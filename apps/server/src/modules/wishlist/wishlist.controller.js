
import * as wishlistService from "./wishlist.service.js";

export const get = async (req, res, next) => {
    try {
        const wishlist = await wishlistService.getWishlist(req.user._id);

        res.json({
            success: true,
            wishlist,
        });
    } catch (error) {
        next(error);
    }
};

export const add = async (req, res, next) => {
    try {
        const wishlist = await wishlistService.addToWishlist(
            req.user._id,
            req.params.productId
        );

        res.json({
            success: true,
            message: "Product added to wishlist",
            wishlist,
        });
    } catch (error) {
        next(error);
    }
};

export const remove = async (req, res, next) => {
    try {
        const wishlist = await wishlistService.removeFromWishlist(
            req.user._id,
            req.params.productId
        );

        res.json({
            success: true,
            message: "Product removed from wishlist",
            wishlist,
        });
    } catch (error) {
        next(error);
    }
};
