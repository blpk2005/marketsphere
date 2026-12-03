import { z } from "zod";

const objectIdRegex = /^[a-f\d]{24}$/i;

export const trackEventSchema = z
    .object({
        eventType: z.enum([
            "product_impression",
            "product_view",
            "product_click",
            "search",
            "category_view",
            "filter",
            "filter_applied",
            "wishlist_add",
            "cart_add",
            "cart_remove",
            "checkout",
            "checkout_started",
        ]),
        productId: z
            .string()
            .regex(objectIdRegex, "Invalid productId")
            .optional(),
        categoryId: z
            .string()
            .regex(objectIdRegex, "Invalid categoryId")
            .optional(),
        searchQuery: z.string().max(200).optional(),
        sessionId: z.string().trim().min(1).max(128).optional(),
        metadata: z.record(z.string(), z.unknown()).optional(),
        idempotencyKey: z.string().trim().min(8).max(100),
    })
    .superRefine((data, ctx) => {
        if (
            [
                "product_impression",
                "product_view",
                "product_click",
                "wishlist_add",
                "cart_add",
                "cart_remove",
            ].includes(data.eventType) &&
            !data.productId
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["productId"],
                message: "productId is required for this event.",
            });
        }

        if (data.eventType === "category_view" && !data.categoryId) {
            ctx.addIssue({
                code: "custom",
                path: ["categoryId"],
                message: "categoryId is required for category_view events.",
            });
        }

        if (data.eventType === "search" && !data.searchQuery?.trim()) {
            ctx.addIssue({
                code: "custom",
                path: ["searchQuery"],
                message: "searchQuery is required for search events.",
            });
        }
    });
