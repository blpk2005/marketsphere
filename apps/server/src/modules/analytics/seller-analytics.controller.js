
import { getSellerAnalytics } from "./seller-analytics.service.js";

export const sellerAnalytics = async (req, res, next) => {
    try {
        const data = await getSellerAnalytics(req.seller._id, req.query);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};
