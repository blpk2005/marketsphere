import { registerSchema, loginSchema } from "./auth.validation.js";
import { registerUser, loginUser } from "./auth.service.js";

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