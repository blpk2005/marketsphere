
import {
    getSellerDashboard,
} from "./seller-portal.service.js";

import {
    getSellerOrders,
    updateSellerOrderItemStatus,
} from "./seller-order.service.js";

import {
    adjustSellerInventory,
} from "./seller-inventory.service.js";

export const dashboard = async (req, res, next) => {
    try {
        const data = await getSellerDashboard(req.seller._id);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const listOrders = async (req, res, next) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const data = await getSellerOrders(req.seller._id, {
            page,
            limit,
            status: req.query.status,
        });

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const updateOrderItem = async (req, res, next) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "processing",
            "shipped",
            "delivered",
            "cancelled",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid fulfillment status.",
            });
        }

        const data = await updateSellerOrderItemStatus({
            sellerId: req.seller._id,
            orderId: req.params.orderId,
            itemId: req.params.itemId,
            status,
        });

        res.status(200).json({
            success: true,
            message: "Order item status updated.",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const adjustInventory = async (req, res, next) => {
    try {
        const { change, note } = req.body;

        if (!Number.isInteger(change) || change === 0) {
            return res.status(400).json({
                success: false,
                message: "change must be a non-zero integer.",
            });
        }

        const data = await adjustSellerInventory({
            sellerId: req.seller._id,
            userId: req.user._id,
            productId: req.params.productId,
            variantId: req.params.variantId,
            change,
            note,
        });

        res.status(200).json({
            success: true,
            message: "Inventory updated successfully.",
            data,
        });
    } catch (error) {
        next(error);
    }
};
