
import { z } from "zod";
import * as cartService from "./cart.service.js";

export const get = async (req, res, next) => {
    try {
        const cart = await cartService.getCart(req.user._id);

        res.json({
            success: true,
            cart,
        });
    } catch (error) {
        next(error);
    }
};

export const add = async (req, res, next) => {
    try {
        const schema = z.object({
            productId: z.string().regex(/^[a-f\d]{24}$/i),
            variantId: z.string().regex(/^[a-f\d]{24}$/i),
            quantity: z.number().int().min(1).max(100),
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item",
                errors: validation.error.flatten(),
            });
        }

        const cart = await cartService.addToCart(
            req.user._id,
            validation.data
        );

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart,
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const schema = z.object({
            quantity: z.number().int().min(1).max(100),
        });

        const validation = schema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid quantity",
                errors: validation.error.flatten(),
            });
        }

        const cart = await cartService.updateCartItem(
            req.user._id,
            req.params.itemId,
            validation.data.quantity
        );

        res.json({ success: true, cart });
    } catch (error) {
        next(error);
    }
};

export const remove = async (req, res, next) => {
    try {
        const cart = await cartService.removeCartItem(
            req.user._id,
            req.params.itemId
        );

        res.json({
            success: true,
            message: "Cart item removed",
            cart,
        });
    } catch (error) {
        next(error);
    }
};

export const clear = async (req, res, next) => {
    try {
        await cartService.clearCart(req.user._id);

        res.json({
            success: true,
            message: "Cart cleared",
        });
    } catch (error) {
        next(error);
    }
};
