import AnalyticsEvent from "./analytics-event.model.js";
import Order from "../orders/order.model.js";
import Product from "../products/product.model.js";
import { parseAnalyticsDateRange } from "./analytics-date.util.js";

const roundRate = (numerator, denominator) =>
    denominator > 0 ? Number(((numerator / denominator) * 100).toFixed(1)) : 0;

export const getSellerAnalytics = async (sellerId, query = {}) => {
    const { range, startDate, endDate, dateMatch } =
        parseAnalyticsDateRange(query);

    const eventMatch = {
        seller: sellerId,
        ...(dateMatch ? { occurredAt: dateMatch } : {}),
    };

    const orderMatch = {
        paymentStatus: "paid",
        "items.seller": sellerId,
        ...(dateMatch ? { createdAt: dateMatch } : {}),
    };

    const [sellerProducts, eventAgg, orderAgg] = await Promise.all([
        Product.find({
            seller: sellerId,
            status: { $ne: "archived" },
        })
            .select("_id name status variants")
            .lean(),

        AnalyticsEvent.aggregate([
            { $match: eventMatch },
            {
                $facet: {
                    byProduct: [
                        { $match: { product: { $ne: null } } },
                        {
                            $group: {
                                _id: "$product",
                                impressions: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "product_impression",
                                                ],
                                            },
                                            1,
                                            0,
                                        ],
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
                                clicks: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "product_click",
                                                ],
                                            },
                                            1,
                                            0,
                                        ],
                                    },
                                },
                                wishlistAdds: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "wishlist_add",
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
                                cancellations: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "cancellation",
                                                ],
                                            },
                                            1,
                                            0,
                                        ],
                                    },
                                },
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
                                clicks: {
                                    $sum: {
                                        $cond: [
                                            {
                                                $eq: [
                                                    "$eventType",
                                                    "product_click",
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
            { $match: orderMatch },
            { $unwind: "$items" },
            {
                $match: {
                    "items.seller": sellerId,
                    "items.fulfillmentStatus": {
                        $nin: ["cancelled", "returned"],
                    },
                },
            },
            {
                $facet: {
                    totals: [
                        {
                            $group: {
                                _id: null,
                                revenue: { $sum: "$items.lineTotal" },
                                unitsSold: { $sum: "$items.quantity" },
                                orderCount: { $addToSet: "$_id" },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                revenue: 1,
                                unitsSold: 1,
                                totalOrders: { $size: "$orderCount" },
                            },
                        },
                    ],
                    byProduct: [
                        {
                            $group: {
                                _id: "$items.product",
                                productName: { $first: "$items.productName" },
                                unitsSold: { $sum: "$items.quantity" },
                                revenue: { $sum: "$items.lineTotal" },
                            },
                        },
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
                            },
                        },
                        { $sort: { _id: 1 } },
                    ],
                },
            },
        ]),
    ]);

    const eventFacet = eventAgg[0] || { byProduct: [], daily: [] };
    const orderFacet = orderAgg[0] || { totals: [], byProduct: [], daily: [] };

    const eventsByProduct = new Map(
        (eventFacet.byProduct || []).map((row) => [String(row._id), row])
    );
    const salesByProduct = new Map(
        (orderFacet.byProduct || []).map((row) => [String(row._id), row])
    );
    const productCatalogMap = new Map(
        (sellerProducts || []).map((p) => [String(p._id), p])
    );

    const allProductIds = new Set([
        ...productCatalogMap.keys(),
        ...eventsByProduct.keys(),
        ...salesByProduct.keys(),
    ]);

    const products = Array.from(allProductIds)
        .map((id) => {
            const doc = productCatalogMap.get(id);
            const ev = eventsByProduct.get(id) || {};
            const sale = salesByProduct.get(id) || {};

            const activeVariants = (doc?.variants || []).filter(
                (v) => v.isActive !== false
            );
            const stock = activeVariants.reduce(
                (sum, v) => sum + (v.stock || 0),
                0
            );
            const hasLowVariant = activeVariants.some(
                (v) => (v.stock || 0) > 0 && (v.stock || 0) <= 5
            );
            const stockStatus = !doc
                ? "archived"
                : stock === 0
                  ? "out_of_stock"
                  : hasLowVariant || stock <= 5
                    ? "low_stock"
                    : "healthy";

            const impressions = ev.impressions || 0;
            const views = ev.views || 0;
            const clicks = ev.clicks || 0;
            const wishlistAdds = ev.wishlistAdds || 0;
            const cartAdds = ev.cartAdds || 0;
            const cancellations = ev.cancellations || 0;
            const unitsSold = sale.unitsSold || 0;
            const revenue = sale.revenue || 0;

            const ctrBase = impressions > 0 ? impressions : views;

            return {
                productId: id,
                name: doc?.name || sale.productName || "Unnamed Product",
                status: doc?.status || "archived",
                stock,
                stockStatus,
                impressions,
                views,
                clicks,
                wishlistAdds,
                cartAdds,
                cancellations,
                unitsSold,
                revenue,
                ctr: roundRate(clicks, ctrBase),
                addToCartRate: roundRate(cartAdds, views),
            };
        })
        .sort(
            (a, b) =>
                b.revenue - a.revenue ||
                b.views - a.views ||
                b.impressions - a.impressions
        );

    const orderTotals = orderFacet.totals?.[0] || {
        revenue: 0,
        unitsSold: 0,
        totalOrders: 0,
    };

    const eventTotals = products.reduce(
        (acc, p) => {
            acc.impressions += p.impressions;
            acc.views += p.views;
            acc.clicks += p.clicks;
            acc.wishlistAdds += p.wishlistAdds;
            acc.cartAdds += p.cartAdds;
            acc.cancellations += p.cancellations;
            return acc;
        },
        {
            impressions: 0,
            views: 0,
            clicks: 0,
            wishlistAdds: 0,
            cartAdds: 0,
            cancellations: 0,
        }
    );

    const timelineMap = new Map();
    for (const row of eventFacet.daily || []) {
        timelineMap.set(row._id, {
            date: row._id,
            views: row.views || 0,
            clicks: row.clicks || 0,
            cartAdds: row.cartAdds || 0,
            purchases: row.purchases || 0,
            revenue: 0,
            unitsSold: 0,
        });
    }
    for (const row of orderFacet.daily || []) {
        const existing = timelineMap.get(row._id) || {
            date: row._id,
            views: 0,
            clicks: 0,
            cartAdds: 0,
            purchases: 0,
            revenue: 0,
            unitsSold: 0,
        };
        existing.revenue = row.revenue || 0;
        existing.unitsSold = row.unitsSold || 0;
        timelineMap.set(row._id, existing);
    }

    const timeline = Array.from(timelineMap.values()).sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    const totalCtrBase =
        eventTotals.impressions > 0
            ? eventTotals.impressions
            : eventTotals.views;

    return {
        dateRange: {
            range,
            startDate,
            endDate,
        },
        totals: {
            revenue: orderTotals.revenue || 0,
            unitsSold: orderTotals.unitsSold || 0,
            totalOrders: orderTotals.totalOrders || 0,
            ...eventTotals,
            ctr: roundRate(eventTotals.clicks, totalCtrBase),
            addToCartRate: roundRate(eventTotals.cartAdds, eventTotals.views),
        },
        products,
        timeline,
    };
};
