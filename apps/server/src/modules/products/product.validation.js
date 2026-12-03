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

export const createProductSchema = z.object({
    name: z.string().trim().min(2).max(150),
    category: z.string().regex(/^[a-f\d]{24}$/i, "Invalid category ID"),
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

export const updateProductSchema = createProductSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided"
    );

export const productStatusSchema = z.object({
    status: z.enum(["draft", "pending", "archived"]),
});
