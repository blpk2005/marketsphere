import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import {
    Cart,
    Product,
    Seller,
    Order,
    InventoryHistory,
    AnalyticsEvent,
} from "../index.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

const stripIdempotencyKey = (order) => {
    const obj = typeof order.toObject === "function" ? order.toObject() : { ...order };
    delete obj.idempotencyKey;
    return obj;
};

export const checkout = async (
    userId,
    shippingAddress,
    idempotencyKey,
    paymentMethod = "simulated"
) => {
    const normalizedKey =
        typeof idempotencyKey === "string" ? idempotencyKey.trim() : "";

    if (!normalizedKey || normalizedKey.length > 100) {
        throw createError("A valid idempotency key is required");
    }

    // Return the existing order if this checkout was already completed.
    const existingOrder = await Order.findOne({
        buyer: userId,
        idempotencyKey: normalizedKey,
    });

    if (existingOrder) {
        return stripIdempotencyKey(existingOrder);
    }

    const session = await mongoose.startSession();

    try {
        let createdOrder;

        await session.withTransaction(async () => {
            // Check again inside the transaction to handle concurrent retries.
            const duplicate = await Order.findOne({
                buyer: userId,
                idempotencyKey: normalizedKey,
            }).session(session);

            if (duplicate) {
                createdOrder = duplicate;
                return;
            }

            const cart = await Cart.findOne({ user: userId }).session(session);

            if (!cart || cart.items.length === 0) {
                throw createError("Your cart is empty");
            }

            const orderId = new mongoose.Types.ObjectId();
            const orderItems = [];
            const historyEntries = [];
            let subtotal = 0;

            for (const cartItem of cart.items) {
                const product = await Product.findOne({
                    _id: cartItem.product,
                    status: "active",
                }).session(session);

                if (!product) {
                    throw createError(
                        "A product in your cart is unavailable",
                        409
                    );
                }

                const seller = await Seller.findOne({
                    _id: product.seller,
                    status: "approved",
                }).session(session);

                if (!seller) {
                    throw createError(
                        "A seller in your cart is unavailable",
                        409
                    );
                }

                const variant = product.variants.id(cartItem.variantId);

                if (!variant || !variant.isActive) {
                    throw createError(
                        "A selected product variant is unavailable",
                        409
                    );
                }

                const quantity = cartItem.quantity;
                const unitPrice = variant.price;

                // Conditional atomic stock decrement.
                const stockUpdate = await Product.updateOne(
                    {
                        _id: product._id,
                        status: "active",
                        variants: {
                            $elemMatch: {
                                _id: variant._id,
                                isActive: true,
                                stock: { $gte: quantity },
                            },
                        },
                    },
                    {
                        $inc: {
                            "variants.$.stock": -quantity,
                        },
                    },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw createError(
                        `Insufficient stock for ${product.name}`,
                        409
                    );
                }

                const lineTotal = unitPrice * quantity;
                subtotal += lineTotal;

                orderItems.push({
                    product: product._id,
                    seller: seller._id,
                    productName: product.name,
                    productImage: product.images[0]?.url || "",
                    variantId: variant._id,
                    sku: variant.sku,
                    selectedAttributes: variant.attributes,
                    quantity,
                    unitPrice,
                    lineTotal,
                });

                historyEntries.push({
                    product: product._id,
                    variantId: variant._id,
                    seller: seller._id,
                    changeType: "sale",
                    previousStock: variant.stock,
                    changedQuantity: -quantity,
                    newStock: variant.stock - quantity,
                    reference: orderId,
                    note: "Stock deducted during checkout",
                    performedBy: userId,
                });
            }

            const [order] = await Order.create(
                [
                    {
                        _id: orderId,
                        orderNumber: `MS-${randomUUID().slice(0, 8).toUpperCase()}`,
                        buyer: userId,
                        items: orderItems,
                        shippingAddress,
                        subtotal,
                        shippingFee: 0,
                        discount: 0,
                        totalAmount: subtotal,
                        paymentMethod,
                        paymentStatus:
                            paymentMethod === "cod" ? "pending" : "paid",
                        orderStatus: "confirmed",
                        idempotencyKey: normalizedKey,
                    },
                ],
                { session }
            );

            await InventoryHistory.insertMany(historyEntries, { session });

            const purchaseEvents = orderItems.map((item) => ({
                eventType: "purchase",
                product: item.product,
                seller: item.seller,
                user: userId,
                idempotencyKey: `purchase:${orderId}:${item.variantId}`,
                metadata: {
                    orderId,
                    orderNumber: order.orderNumber,
                    variantId: item.variantId,
                    quantity: item.quantity,
                    lineTotal: item.lineTotal,
                },
                occurredAt: new Date(),
            }));

            await AnalyticsEvent.insertMany(purchaseEvents, { session });

            await Cart.updateOne(
                { user: userId },
                { $set: { items: [] } },
                { session }
            );

            createdOrder = order;
        });

        return stripIdempotencyKey(createdOrder);
    } catch (error) {
        // A duplicate key can occur if two retries race on the same key.
        if (error.code === 11000) {
            const duplicate = await Order.findOne({
                buyer: userId,
                idempotencyKey: normalizedKey,
            });

            if (duplicate) return stripIdempotencyKey(duplicate);
        }

        throw error;
    } finally {
        await session.endSession();
    }
};

export const getMyOrders = async (userId) => {
    return Order.find({ buyer: userId })
        .sort({ createdAt: -1 })
        .select("-idempotencyKey")
        .populate("items.seller", "storeName slug logo");
};

export const getOrderById = async (userId, orderId) => {
    assertValidObjectId(orderId, "order ID");

    const order = await Order.findOne({
        _id: orderId,
        buyer: userId,
    })
        .select("-idempotencyKey")
        .populate("items.seller", "storeName slug logo");

    if (!order) {
        throw createError("Order not found", 404);
    }

    return order;
};
