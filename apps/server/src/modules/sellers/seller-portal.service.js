
import Product from "../products/product.model.js";
import Order from "../orders/order.model.js";

export const getSellerDashboard = async (sellerId) => {
    const [
        totalProducts,
        activeProducts,
        pendingProducts,
        orderCount,
        revenueResult,
        recentOrders,
    ] = await Promise.all([
        Product.countDocuments({ seller: sellerId }),

        Product.countDocuments({
            seller: sellerId,
            status: "active",
        }),

        Product.countDocuments({
            seller: sellerId,
            status: "pending",
        }),

        Order.countDocuments({
            "items.seller": sellerId,
        }),

        Order.aggregate([
            { $match: { paymentStatus: "paid", "items.seller": sellerId } },
            { $unwind: "$items" },
            { $match: { "items.seller": sellerId } },
            {
                $group: {
                    _id: null,
                    revenue: { $sum: "$items.lineTotal" },
                    unitsSold: { $sum: "$items.quantity" },
                },
            },
        ]),

        Order.find({ "items.seller": sellerId })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("buyer", "name email")
            .lean(),
    ]);

    const revenue = revenueResult[0] || {
        revenue: 0,
        unitsSold: 0,
    };

    // Only show this seller's items in each order.
    const sellerRecentOrders = recentOrders.map((order) => ({
        ...order,
        items: order.items.filter(
            (item) => String(item.seller) === String(sellerId)
        ),
    }));

    return {
        summary: {
            totalProducts,
            activeProducts,
            pendingProducts,
            totalOrders: orderCount,
            totalRevenue: revenue.revenue,
            unitsSold: revenue.unitsSold,
        },
        recentOrders: sellerRecentOrders,
    };
};
