import AnalyticsEvent from "./analytics-event.model.js";
import Order from "../orders/order.model.js";

export const getSellerAnalytics = async (sellerId) => {
    const [products, sales] = await Promise.all([
        AnalyticsEvent.aggregate([
            { $match: { seller: sellerId } },
            {
                $group: {
                    _id: "$product",
                    views: {
                        $sum: {
                            $cond: [{ $eq: ["$eventType", "product_view"] }, 1, 0],
                        },
                    },
                    clicks: {
                        $sum: {
                            $cond: [{ $eq: ["$eventType", "product_click"] }, 1, 0],
                        },
                    },
                    wishlistAdds: {
                        $sum: {
                            $cond: [{ $eq: ["$eventType", "wishlist_add"] }, 1, 0],
                        },
                    },
                    cartAdds: {
                        $sum: {
                            $cond: [{ $eq: ["$eventType", "cart_add"] }, 1, 0],
                        },
                    },
                },
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "product",
                },
            },
            { $unwind: "$product" },
            {
                $project: {
                    productId: "$_id",
                    name: "$product.name",
                    views: 1,
                    clicks: 1,
                    wishlistAdds: 1,
                    cartAdds: 1,
                },
            },
            { $sort: { views: -1 } },
        ]),

        Order.aggregate([
            { $match: { paymentStatus: "paid", "items.seller": sellerId } },
            { $unwind: "$items" },
            {
                $match: {
                    "items.seller": sellerId,
                    "items.fulfillmentStatus": { $nin: ["cancelled", "returned"] },
                },
            },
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
        ]),
    ]);

    const totals = sales[0] || {
        revenue: 0,
        unitsSold: 0,
        totalOrders: 0,
    };

    return {
        totals,
        products,
    };
};
