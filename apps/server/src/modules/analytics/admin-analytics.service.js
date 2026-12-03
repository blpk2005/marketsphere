import AnalyticsEvent from "./analytics-event.model.js";
import Order from "../orders/order.model.js";
import Product from "../products/product.model.js";
import Seller from "../sellers/seller.model.js";
import User from "../users/user.model.js";
import { parseAnalyticsDateRange } from "./analytics-date.util.js";

export const getMarketplaceAnalytics = async (query = {}) => {
    const { range, startDate, endDate, dateMatch } =
        parseAnalyticsDateRange(query);

    const orderDateFilter = dateMatch ? { createdAt: dateMatch } : {};
    const eventMatchStage = dateMatch
        ? [{ $match: { occurredAt: dateMatch } }]
        : [];

    const [
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        eventAgg,
        orderAgg,
    ] = await Promise.all([
        User.countDocuments(),
        Seller.countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(orderDateFilter),

        AnalyticsEvent.aggregate([
            ...eventMatchStage,
            {
                $facet: {
                    counts: [
                        {
                            $group: {
                                _id: "$eventType",
                                count: { $sum: 1 },
                            },
                        },
                    ],
                    daily: [
                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: "%Y-%m-%d",
                                        date: "$occurredAt",
                                    },
                                },
                                views: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "product_view",
                                                ],
                                            },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                cartAdds: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$eventType", "cart_add"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                purchases: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$eventType", "purchase"] },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                            },
                        },
                        { $sort: { _id: 1 } },
                    ],
                },
            },
        ]),

        Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid",
                    orderStatus: { $ne: "cancelled" },
                    ...orderDateFilter,
                },
            },
            { $unwind: "$items" },
            {
                $match: {
                    "items.fulfillmentStatus": {
                        $nin: ["cancelled", "returned"],
                    },
                },
            },
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                totalRevenue: { $sum: "$items.lineTotal" },
                                totalUnitsSold: { $sum: "$items.quantity" },
                            },
                        },
                    ],
                    topProducts: [
                        {
                            $group: {
                                _id: "$items.product",
                                productName: { $first: "$items.productName" },
                                sellerId: { $first: "$items.seller" },
                                unitsSold: { $sum: "$items.quantity" },
                                revenue: { $sum: "$items.lineTotal" },
                                orderIds: { $addToSet: "$_id" },
                            },
                        },
                        {
                            $lookup: {
                                from: "sellers",
                                localField: "sellerId",
                                foreignField: "_id",
                                as: "sellerDoc",
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                productId: "$_id",
                                productName: 1,
                                storeName: {
                                    $ifNull: [
                                        {
                                            $arrayElemAt: [
                                                "$sellerDoc.storeName",
                                                0,
                                            ],
                                        },
                                        "Marketplace Seller",
                                    ],
                                },
                                unitsSold: 1,
                                revenue: 1,
                                ordersCount: { $size: "$orderIds" },
                            },
                        },
                        { $sort: { revenue: -1, unitsSold: -1 } },
                        { $limit: 8 },
                    ],
                    sellerPerformance: [
                        {
                            $group: {
                                _id: "$items.seller",
                                unitsSold: { $sum: "$items.quantity" },
                                revenue: { $sum: "$items.lineTotal" },
                                orderIds: { $addToSet: "$_id" },
                            },
                        },
                        {
                            $lookup: {
                                from: "sellers",
                                localField: "_id",
                                foreignField: "_id",
                                as: "sellerDoc",
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                sellerId: "$_id",
                                storeName: {
                                    $ifNull: [
                                        {
                                            $arrayElemAt: [
                                                "$sellerDoc.storeName",
                                                0,
                                            ],
                                        },
                                        "Unknown Seller",
                                    ],
                                },
                                unitsSold: 1,
                                revenue: 1,
                                ordersCount: { $size: "$orderIds" },
                            },
                        },
                        { $sort: { revenue: -1, unitsSold: -1 } },
                        { $limit: 8 },
                    ],
                    daily: [
                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: "%Y-%m-%d",
                                        date: "$createdAt",
                                    },
                                },
                                revenue: { $sum: "$items.lineTotal" },
                                unitsSold: { $sum: "$items.quantity" },
                                orderIds: { $addToSet: "$_id" },
                            },
                        },
                        {
                            $project: {
                                _id: 1,
                                revenue: 1,
                                unitsSold: 1,
                                orders: { $size: "$orderIds" },
                            },
                        },
                        { $sort: { _id: 1 } },
                    ],
                },
            },
        ]),
    ]);

    const isFacetEventResult =
        Array.isArray(eventAgg) &&
        eventAgg[0] &&
        Array.isArray(eventAgg[0].counts);
    const rawEventCounts = isFacetEventResult
        ? eventAgg[0].counts
        : eventAgg || [];
    const rawEventDaily = isFacetEventResult ? eventAgg[0].daily || [] : [];

    const events = Object.fromEntries(
        rawEventCounts.map((event) => [event._id, event.count])
    );

    const isFacetOrderResult =
        Array.isArray(orderAgg) &&
        orderAgg[0] &&
        Array.isArray(orderAgg[0].summary);
    const orderSummary = isFacetOrderResult
        ? orderAgg[0].summary?.[0]
        : orderAgg?.[0];
    const topProducts = isFacetOrderResult
        ? orderAgg[0].topProducts || []
        : [];
    const sellerPerformance = isFacetOrderResult
        ? orderAgg[0].sellerPerformance || []
        : [];
    const rawOrderDaily = isFacetOrderResult ? orderAgg[0].daily || [] : [];

    const timelineMap = new Map();
    for (const row of rawEventDaily) {
        timelineMap.set(row._id, {
            date: row._id,
            views: row.views || 0,
            cartAdds: row.cartAdds || 0,
            purchases: row.purchases || 0,
            revenue: 0,
            orders: 0,
        });
    }
    for (const row of rawOrderDaily) {
        const entry = timelineMap.get(row._id) || {
            date: row._id,
            views: 0,
            cartAdds: 0,
            purchases: 0,
            revenue: 0,
            orders: 0,
        };
        entry.revenue = row.revenue || 0;
        entry.orders = row.orders || 0;
        timelineMap.set(row._id, entry);
    }

    const timeline = Array.from(timelineMap.values()).sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    return {
        dateRange: {
            range,
            startDate,
            endDate,
        },
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        totalRevenue: orderSummary?.totalRevenue || 0,
        totalUnitsSold: orderSummary?.totalUnitsSold || 0,
        events: {
            productImpressions: events.product_impression || 0,
            productViews: events.product_view || 0,
            productClicks: events.product_click || 0,
            searches: events.search || 0,
            categoryViews: events.category_view || 0,
            filters: (events.filter || 0) + (events.filter_applied || 0),
            wishlistAdds: events.wishlist_add || 0,
            cartAdds: events.cart_add || 0,
            cartRemovals: events.cart_remove || 0,
            checkouts:
                (events.checkout || 0) + (events.checkout_started || 0),
            purchases: events.purchase || 0,
            cancellations: events.cancellation || 0,
            returns: events.return || 0,
        },
        topProducts,
        sellerPerformance,
        timeline,
    };
};
