import { z } from "zod";

export const createCategorySchema = z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(500).optional().default(""),
    image: z.string().url().optional().or(z.literal("")),
    parentCategory: z
        .string()
        .regex(/^[a-f\d]{24}$/i, "Invalid parent category ID")
        .nullable()
        .optional(),
    isActive: z.boolean().optional(),
});

export const updateCategorySchema = createCategorySchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided"
    );

export const reviewCategorySchema = z.object({
    action: z.enum(["approve", "reject"]),
});
