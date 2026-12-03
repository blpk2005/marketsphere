
import Seller from "./seller.model.js";

export const requireApprovedSeller = async (req, res, next) => {
    try {
        const seller = await Seller.findOne({
            user: req.user._id,
            status: "approved",
        });

        if (!seller) {
            return res.status(403).json({
                success: false,
                message: "You need an approved seller account to access this resource.",
            });
        }

        req.seller = seller;
        next();
    } catch (error) {
        next(error);
    }
};
