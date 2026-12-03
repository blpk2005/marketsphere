import AnalyticsEvent from "./analytics-event.model.js";
import Order from "../orders/order.model.js";
import Product from "../products/product.model.js";
import Seller from "../sellers/seller.model.js";
import User from "../users/user.model.js";

export const getMarketplaceAnalytics = async () => {
    const [
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        eventCounts,
        revenueData,
    ] = await Promise.all([
        User.countDocuments(),
        Seller.countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(),

        AnalyticsEvent.aggregate([
            {
                $group: {
                    _id: "$eventType",
                    count: { $sum: 1 },
                },
            },
        ]),

        Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid",
                    orderStatus: { $ne: "cancelled" },
                },
            },
            { $unwind: "$items" },
            {
                $match: {
                    "items.fulfillmentStatus": { $nin: ["cancelled", "returned"] },
                },
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$items.lineTotal" },
                },
            },
        ]),
    ]);

    const events = Object.fromEntries(
        eventCounts.map((event) => [event._id, event.count])
    );

    return {
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        totalRevenue: revenueData[0]?.totalRevenue || 0,
        events: {
            productViews: events.product_view || 0,
            productClicks: events.product_click || 0,
            searches: events.search || 0,
            filters: (events.filter || 0) + (events.filter_applied || 0),
            wishlistAdds: events.wishlist_add || 0,
            cartAdds: events.cart_add || 0,
            checkouts:
                (events.checkout || 0) + (events.checkout_started || 0),
            purchases: events.purchase || 0,
        },
    };
};
