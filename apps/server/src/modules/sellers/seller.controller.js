
import { z } from "zod";
import * as sellerService from "./seller.service.js";

const applicationSchema = z.object({
    storeName: z.string().trim().min(2).max(100),
    description: z.string().trim().max(1000).optional(),
    logo: z.string().trim().url().optional().or(z.literal("")),
    contactEmail: z.string().email().optional(),
    phone: z.string().trim().max(20).optional(),
});

const updateSellerProfileSchema = z.object({
    description: z.string().trim().max(1000).optional(),
    logo: z.string().trim().url().optional().or(z.literal("")),
    contactEmail: z.string().trim().email().optional().or(z.literal("")),
    phone: z.string().trim().max(20).optional(),
    address: z
        .object({
            street: z.string().trim().max(200).optional().default(""),
            city: z.string().trim().max(100).optional().default(""),
            state: z.string().trim().max(100).optional().default(""),
            country: z.string().trim().max(100).optional().default(""),
            postalCode: z.string().trim().max(20).optional().default(""),
        })
        .optional(),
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

export const updateMine = async (req, res, next) => {
    try {
        const validation = updateSellerProfileSchema.safeParse(req.body || {});

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid store profile details",
                errors: validation.error.flatten(),
            });
        }

        const seller = await sellerService.updateMySellerProfile(
            req.user._id,
            validation.data
        );

        res.json({
            success: true,
            message: "Store profile updated",
            seller,
        });
    } catch (error) {
        next(error);
    }
};

export const listPlans = async (req, res, next) => {
    try {
        const plans = await sellerService.listSellerPlans();

        res.json({
            success: true,
            plans,
        });
    } catch (error) {
        next(error);
    }
};
