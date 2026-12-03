
import { getMarketplaceAnalytics } from "./admin-analytics.service.js";

export const marketplaceAnalytics = async (req, res, next) => {
    try {
        const data = await getMarketplaceAnalytics(req.query);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};
