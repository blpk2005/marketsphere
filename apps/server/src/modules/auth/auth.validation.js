import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1).max(72),
});

export const forgotPasswordSchema = z.object({
    email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
    token: z.string().trim().min(20, "Invalid reset token").max(200),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .max(72),
});