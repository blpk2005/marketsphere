import {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} from "./auth.validation.js";
import {
    registerUser,
    loginUser,
    requestPasswordReset,
    resetPasswordWithToken,
} from "./auth.service.js";
import { getAllowedOrigins } from "../../middleware/csrf.middleware.js";

const cookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite:
            process.env.COOKIE_SAME_SITE || (isProduction ? "none" : "lax"),
        path: "/",
        maxAge: 24 * 60 * 60 * 1000,
    };
};

const sendAuthResponse = (res, result, statusCode = 200) => {
    const cookieName = process.env.COOKIE_NAME || "marketsphere_token";

    res.cookie(cookieName, result.token, cookieOptions());

    return res.status(statusCode).json({
        success: true,
        message: "Authentication successful",
        user: result.user,
    });
};

export const register = async (req, res, next) => {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details",
                errors: validation.error.flatten(),
            });
        }

        const result = await registerUser(validation.data);

        return sendAuthResponse(res, result, 201);
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login details",
                errors: validation.error.flatten(),
            });
        }

        const result = await loginUser(validation.data);

        return sendAuthResponse(res, result);
    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    const cookieName = process.env.COOKIE_NAME || "marketsphere_token";
    const { maxAge: _maxAge, ...clearOptions } = cookieOptions();

    res.clearCookie(cookieName, clearOptions);

    return res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
};

export const getCurrentUser = (req, res) => {
    const { _id, name, email, role, avatar, isEmailVerified } = req.user;

    return res.status(200).json({
        success: true,
        user: {
            id: _id,
            name,
            email,
            role,
            avatar,
            isEmailVerified,
        },
    });
};

const resolveClientBaseUrl = (req) => {
    const allowed = getAllowedOrigins();
    const requestOrigin = req.get("origin")?.replace(/\/$/, "");
    const host = req.get("host");
    const sameOrigin = host ? `${req.protocol}://${host}` : "";

    if (
        requestOrigin &&
        (allowed.includes(requestOrigin) || requestOrigin === sameOrigin)
    ) {
        return requestOrigin;
    }

    if (sameOrigin && !sameOrigin.includes("localhost")) {
        return sameOrigin;
    }

    return (
        process.env.RENDER_EXTERNAL_URL?.replace(/\/$/, "") ||
        allowed[0] ||
        "http://localhost:5173"
    );
};

export const forgotPassword = async (req, res, next) => {
    try {
        const validation = forgotPasswordSchema.safeParse(req.body || {});
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address",
                errors: validation.error.flatten(),
            });
        }

        const result = await requestPasswordReset(validation.data.email, {
            baseUrl: resolveClientBaseUrl(req),
        });

        return res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req, res, next) => {
    try {
        const validation = resetPasswordSchema.safeParse(req.body || {});
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid password reset details",
                errors: validation.error.flatten(),
            });
        }

        const result = await resetPasswordWithToken(validation.data);

        return res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};