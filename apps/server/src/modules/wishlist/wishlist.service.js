import { Wishlist, Product, Seller } from "../index.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

export const getWishlist = async (userId) => {
    const wishlist = await Wishlist.findOne({ user: userId }).populate({
        path: "products",
        match: { status: "active" },
        populate: {
            path: "seller",
            select: "storeName slug logo status",
        },
    });

    if (!wishlist) {
        return { user: userId, products: [] };
    }

    const wishlistObj = wishlist.toObject();
    wishlistObj.products = wishlistObj.products.filter(
        (product) => product && product.seller?.status === "approved"
    );

    return wishlistObj;
};

export const addToWishlist = async (userId, productId) => {
    assertValidObjectId(productId, "product ID");

    const product = await Product.findOne({
        _id: productId,
        status: "active",
    });

    if (!product) {
        throw createError("Product not found", 404);
    }

    const approvedSeller = await Seller.exists({
        _id: product.seller,
        status: "approved",
    });

    if (!approvedSeller) {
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
    assertValidObjectId(productId, "product ID");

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
