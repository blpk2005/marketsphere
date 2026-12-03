
import Order from "../orders/order.model.js";

export const getSellerOrders = async (
    sellerId,
    { page = 1, limit = 10, status } = {}
) => {
    const query = { "items.seller": sellerId };

    if (status) {
        query.items = {
            $elemMatch: {
                seller: sellerId,
                fulfillmentStatus: status,
            },
        };
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
        Order.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("buyer", "name email")
            .lean(),

        Order.countDocuments(query),
    ]);

    const filteredOrders = orders.map((order) => ({
        ...order,
        items: order.items.filter(
            (item) => String(item.seller) === String(sellerId)
        ),
    }));

    return {
        orders: filteredOrders,
        pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        },
    };
};

const allowedTransitions = {
    pending: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
    returned: [],
};

export const updateSellerOrderItemStatus = async ({
    sellerId,
    orderId,
    itemId,
    status,
}) => {
    const order = await Order.findOne({
        _id: orderId,
        "items._id": itemId,
        "items.seller": sellerId,
    });

    if (!order) {
        const error = new Error("Order item not found for this seller.");
        error.statusCode = 404;
        throw error;
    }

    const item = order.items.id(itemId);

    if (!item || String(item.seller) !== String(sellerId)) {
        const error = new Error("You cannot update this order item.");
        error.statusCode = 403;
        throw error;
    }

    const currentStatus = item.fulfillmentStatus;

    if (!allowedTransitions[currentStatus]?.includes(status)) {
        const error = new Error(
            `Cannot change fulfillment status from ${currentStatus} to ${status}.`
        );
        error.status = 400;
        throw error;
    }

    item.fulfillmentStatus = status;
    await order.save();

    return {
        orderId: order._id,
        itemId: item._id,
        fulfillmentStatus: item.fulfillmentStatus,
    };
};
