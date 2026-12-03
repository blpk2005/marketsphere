import { z } from "zod";

const variantSchema = z.object({
    _id: z
        .string()
        .regex(/^[a-f\d]{24}$/i, "Invalid variant ID")
        .optional(),
    sku: z.string().trim().min(2).max(50),
    attributes: z.record(z.string(), z.string()).default({}),
    price: z.number().nonnegative(),
    compareAtPrice: z.number().nonnegative().optional(),
    stock: z.number().int().nonnegative().default(0),
    isActive: z.boolean().optional(),
});

const hasUniqueVariantSkus = (variants) => {
    const skus = variants.map((variant) => variant.sku.toLowerCase());
    return new Set(skus).size === skus.length;
};

const objectIdSchema = z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid category ID");

const baseProductSchema = z.object({
    name: z.string().trim().min(2).max(150),
    category: objectIdSchema.optional(),
    categories: z.array(objectIdSchema).max(10).optional(),
    customCategoryName: z
        .string()
        .trim()
        .min(2, "Custom category name must be at least 2 characters")
        .max(80, "Custom category name cannot exceed 80 characters")
        .optional()
        .or(z.literal("")),
    description: z.string().trim().min(10).max(5000),
    brand: z.string().trim().max(100).optional().default(""),
    images: z
        .array(
            z.object({
                url: z.string().url(),
                alt: z.string().max(200).optional().default(""),
            })
        )
        .max(10)
        .default([]),
    specifications: z.record(z.string(), z.string()).default({}),
    variants: z
        .array(variantSchema)
        .min(1)
        .refine(
            hasUniqueVariantSkus,
            "Variant SKUs must be unique within a product"
        ),
});

export const createProductSchema = baseProductSchema.superRefine(
    (data, ctx) => {
        const hasCategory =
            Boolean(data.category) ||
            (Array.isArray(data.categories) && data.categories.length > 0) ||
            Boolean(data.customCategoryName?.trim());
        if (!hasCategory) {
            ctx.addIssue({
                code: "custom",
                path: ["categories"],
                message:
                    "Select at least one category or enter a custom category name",
            });
        }
    }
);

export const updateProductSchema = baseProductSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided"
    );

export const productStatusSchema = z.object({
    status: z.enum(["draft", "pending", "archived"]),
});
