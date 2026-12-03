
import { z } from "zod";
import * as sellerService from "./seller.service.js";

const applicationSchema = z.object({
    storeName: z.string().trim().min(2).max(100),
    description: z.string().trim().max(1000).optional(),
    contactEmail: z.string().email().optional(),
    phone: z.string().trim().max(20).optional(),
});

export const apply = async (req, res, next) => {
    try {
        const validation = applicationSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller application",
                errors: validation.error.flatten(),
            });
        }

        const seller = await sellerService.applyAsSeller(
            req.user._id,
            validation.data
        );

        res.status(201).json({
            success: true,
            message: "Seller application submitted for review",
            seller,
        });
    } catch (error) {
        next(error);
    }
};

export const getMine = async (req, res, next) => {
    try {
        const seller = await sellerService.getMySellerProfile(req.user._id);

        res.json({
            success: true,
            seller,
        });
    } catch (error) {
        next(error);
    }
};
