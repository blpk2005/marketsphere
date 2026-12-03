import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../index.js";
import { createError } from "../../utils/appError.js";
import { emailService } from "../../services/email.service.js";

const createToken = (userId) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw createError("JWT_SECRET is not configured", 500);
    }

    return jwt.sign(
        { sub: userId.toString() },
        secret,
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        }
    );
};

export const registerUser = async ({ name, email, password }) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw createError("An account with this email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "buyer",
    });

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        token: createToken(user._id),
    };
};

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive) {
        throw createError("Invalid email or password", 401);
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatches) {
        throw createError("Invalid email or password", 401);
    }

    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
        token: createToken(user._id),
    };
};

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

export const requestPasswordReset = async (email, { baseUrl } = {}) => {
    const user = await User.findOne({ email });

    if (!user) {
        throw createError("No account found with this email address", 404);
    }

    if (user.role === "admin") {
        throw createError(
            "Password reset is not available for administrator accounts",
            403
        );
    }

    if (!user.isActive) {
        throw createError("This account has been deactivated", 403);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save();

    const cleanBaseUrl = (baseUrl || "http://localhost:5173").replace(/\/$/, "");
    const resetUrl = `${cleanBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    try {
        await emailService.sendPasswordResetEmail({
            to: user.email,
            name: user.name,
            resetUrl,
        });
    } catch (error) {
        user.resetPasswordTokenHash = null;
        user.resetPasswordExpiresAt = null;
        await user.save();
        throw error;
    }

    return {
        message: "Password reset link sent to your email address",
    };
};

export const resetPasswordWithToken = async ({ token, password }) => {
    const tokenHash = crypto
        .createHash("sha256")
        .update(String(token))
        .digest("hex");

    const user = await User.findOne({
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: { $gt: new Date() },
    }).select("+password +resetPasswordTokenHash +resetPasswordExpiresAt");

    if (!user) {
        throw createError("Reset link is invalid or has expired", 400);
    }

    if (user.role === "admin") {
        throw createError(
            "Password reset is not available for administrator accounts",
            403
        );
    }

    if (!user.isActive) {
        throw createError("This account has been deactivated", 403);
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    return {
        message: "Password has been reset successfully",
    };
};
