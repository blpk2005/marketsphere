
import { z } from "zod";
import * as orderService from "./order.service.js";

const shippingSchema = z.object({
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(20),
    street: z.string().trim().min(3).max(200),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(3).max(15),
    country: z.string().trim().min(2).max(100),
});

const checkoutSchema = z.object({
    shippingAddress: shippingSchema,
    paymentMethod: z.enum(["simulated", "cod"]).optional().default("simulated"),
});

export const checkout = async (req, res, next) => {
    try {
        const validation = checkoutSchema.safeParse(req.body || {});

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid checkout details",
                errors: validation.error.flatten(),
            });
        }

        const idempotencyKey = req.get("Idempotency-Key");

        const order = await orderService.checkout(
            req.user._id,
            validation.data.shippingAddress,
            idempotencyKey,
            validation.data.paymentMethod
        );

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order,
        });
    } catch (error) {
        next(error);
    }
};

export const mine = async (req, res, next) => {
    try {
        const orders = await orderService.getMyOrders(req.user._id);

        res.json({
            success: true,
            orders,
        });
    } catch (error) {
        next(error);
    }
};

export const getById = async (req, res, next) => {
    try {
        const order = await orderService.getOrderById(
            req.user._id,
            req.params.id
        );

        res.json({
            success: true,
            order,
        });
    } catch (error) {
        next(error);
    }
};
