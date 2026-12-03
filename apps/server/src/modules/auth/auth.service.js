import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../index.js";
import { createError } from "../../utils/appError.js";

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
