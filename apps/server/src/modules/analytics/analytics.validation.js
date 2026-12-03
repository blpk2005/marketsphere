
import { z } from "zod";

export const trackEventSchema = z.object({
    eventType: z.enum([
        "product_view",
        "product_click",
        "search",
        "filter",
        "wishlist_add",
        "cart_add",
        "checkout",
    ]),
    productId: z.string().optional(),
    categoryId: z.string().optional(),
    searchQuery: z.string().max(200).optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    idempotencyKey: z.string().min(8).max(100),
}).superRefine((data, ctx) => {
    if (
        ["product_view", "product_click", "wishlist_add", "cart_add"].includes(
            data.eventType
        ) &&
        !data.productId
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["productId"],
            message: "productId is required for this event.",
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
