import mongoose from "mongoose";
import Order from "../orders/order.model.js";
import Product from "../products/product.model.js";
import InventoryHistory from "../inventory/inventory-history.model.js";
import AnalyticsEvent from "../analytics/analytics-event.model.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

/**
 * Projects only the seller's own items and totals from a multi-seller order,
 * avoiding exposure of other sellers' line totals or internal idempotency keys.
 */
export const sanitizeOrderForSeller = (order, sellerId) => {
    const sellerItems = order.items.filter(
        (item) => String(item.seller) === String(sellerId)
    );
    const sellerSubtotal = sellerItems.reduce(
        (sum, item) => sum + item.lineTotal,
        0
    );

    return {
        _id: order._id,
        orderNumber: order.orderNumber,
        buyer: order.buyer,
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        items: sellerItems,
        sellerSubtotal,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
    };
};

/**
 * Derives overall orderStatus from individual item fulfillment statuses.
 */
export const deriveOrderStatus = (items) => {
    const statuses = items.map((item) => item.fulfillmentStatus);

    if (statuses.every((s) => s === "cancelled")) {
        return "cancelled";
    }
    if (statuses.some((s) => s === "cancelled")) {
        return "partially_cancelled";
    }
    if (statuses.every((s) => s === "delivered")) {
        return "delivered";
    }
    if (statuses.some((s) => s === "shipped" || s === "delivered")) {
        return "shipped";
    }
    if (statuses.some((s) => s === "processing")) {
        return "processing";
    }
    return "confirmed";
};

export const getSellerOrders = async (
    sellerId,
    { page = 1, limit = 10, status } = {}
) => {
    const query = { "items.seller": sellerId };

    if (status !== undefined && status !== "") {
        const allowedStatuses = [
            "pending",
            "processing",
            "shipped",
            "delivered",
            "cancelled",
            "returned",
        ];
        if (typeof status !== "string" || !allowedStatuses.includes(status)) {
            throw createError("Invalid order status filter", 400);
        }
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

    const filteredOrders = orders.map((order) =>
        sanitizeOrderForSeller(order, sellerId)
    );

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
    userId,
    orderId,
    itemId,
    status,
}) => {
    assertValidObjectId(orderId, "order ID");
    assertValidObjectId(itemId, "order item ID");

    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {
            const order = await Order.findOne({
                _id: orderId,
                "items._id": itemId,
                "items.seller": sellerId,
            }).session(session);

            if (!order) {
                throw createError("Order item not found for this seller.", 404);
            }

            const item = order.items.id(itemId);

            if (!item || String(item.seller) !== String(sellerId)) {
                throw createError("You cannot update this order item.", 403);
            }

            const currentStatus = item.fulfillmentStatus;

            if (!allowedTransitions[currentStatus]?.includes(status)) {
                throw createError(
                    `Cannot change fulfillment status from ${currentStatus} to ${status}.`,
                    400
                );
            }

            item.fulfillmentStatus = status;

            if (status === "cancelled") {
                const product = await Product.findOne({
                    _id: item.product,
                    seller: sellerId,
                }).session(session);

                const variant = product?.variants.id(item.variantId);
                if (product && variant) {
                    const previousStock = variant.stock;
                    const newStock = previousStock + item.quantity;

                    await Product.updateOne(
                        {
                            _id: product._id,
                            "variants._id": variant._id,
                        },
                        {
                            $inc: { "variants.$.stock": item.quantity },
                        },
                        { session }
                    );

                    await InventoryHistory.create(
                        [
                            {
                                product: product._id,
                                variantId: variant._id,
                                seller: sellerId,
                                changeType: "cancellation",
                                previousStock,
                                changedQuantity: item.quantity,
                                newStock,
                                reference: order._id,
                                note: `Order ${order.orderNumber} item cancelled`,
                                performedBy: userId || sellerId,
                            },
                        ],
                        { session }
                    );
                }

                await AnalyticsEvent.create(
                    [
                        {
                            eventType: "cancellation",
                            product: item.product,
                            seller: sellerId,
                            user: order.buyer,
                            idempotencyKey: `cancellation:${order._id}:${item._id}`,
                            metadata: {
                                orderId: order._id,
                                orderNumber: order.orderNumber,
                                variantId: item.variantId,
                                quantity: item.quantity,
                                lineTotal: item.lineTotal,
                            },
                            occurredAt: new Date(),
                        },
                    ],
                    { session }
                );
            }

            order.orderStatus = deriveOrderStatus(order.items);
            if (order.orderStatus === "cancelled") {
                order.paymentStatus = "refunded";
            } else if (
                order.orderStatus === "delivered" &&
                order.paymentMethod === "cod" &&
                order.paymentStatus === "pending"
            ) {
                order.paymentStatus = "paid";
            }

            await order.save({ session });

            result = {
                orderId: order._id,
                itemId: item._id,
                fulfillmentStatus: item.fulfillmentStatus,
                orderStatus: order.orderStatus,
            };
        });

        return result;
    } finally {
        await session.endSession();
    }
};
