import jwt from "jsonwebtoken";
import { User } from "../index.js";

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        const error = new Error("JWT_SECRET is not configured");
        error.status = 500;
        throw error;
    }
    return secret;
};

const loadAuthenticatedUser = async (token) => {
    const decoded = jwt.verify(token, getJwtSecret(), {
        algorithms: ["HS256"],
    });

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
        return null;
    }
    return user;
};

export const protect = async (req, res, next) => {
    try {
        const cookieName = process.env.COOKIE_NAME || "marketsphere_token";
        const token = req.cookies?.[cookieName];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const user = await loadAuthenticatedUser(token);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or inactive account",
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.status === 500) {
            return next(error);
        }

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication",
        });
    }
};

/**
 * Attaches req.user when a valid auth cookie is present, without blocking anonymous callers.
 */
export const optionalProtect = async (req, res, next) => {
    try {
        const cookieName = process.env.COOKIE_NAME || "marketsphere_token";
        const token = req.cookies?.[cookieName];

        if (!token) {
            return next();
        }

        const user = await loadAuthenticatedUser(token);
        if (user) {
            req.user = user;
        }
        return next();
    } catch (error) {
        if (error.status === 500) {
            return next(error);
        }
        return next();
    }
};

export const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource",
            });
        }

        next();
    };
};
