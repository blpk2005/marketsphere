
import mongoose from "mongoose";
import { Wishlist, Product } from "../index.js";

const createError = (message, status = 400) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

export const getWishlist = async (userId) => {
    let wishlist = await Wishlist.findOne({ user: userId })
        .populate({
            path: "products",
            match: { status: "active" },
            populate: {
                path: "seller",
                select: "storeName slug",
            },
        });

    if (!wishlist) {
        wishlist = { user: userId, products: [] };
    }

    return wishlist;
};

export const addToWishlist = async (userId, productId) => {
    if (!mongoose.isValidObjectId(productId)) {
        throw createError("Invalid product ID");
    }

    const product = await Product.findOne({
        _id: productId,
        status: "active",
    });

    if (!product) {
        throw createError("Product not found", 404);
    }

    await Wishlist.findOneAndUpdate(
        { user: userId },
        {
            $addToSet: {
                products: product._id,
            },
        },
        { upsert: true, new: true }
    );

    return getWishlist(userId);
};

export const removeFromWishlist = async (userId, productId) => {
    if (!mongoose.isValidObjectId(productId)) {
        throw createError("Invalid product ID");
    }

    const wishlist = await Wishlist.findOneAndUpdate(
        { user: userId },
        {
            $pull: {
                products: productId,
            },
        },
        { new: true }
    );

    if (!wishlist) {
        throw createError("Wishlist not found", 404);
    }

    return getWishlist(userId);
};
