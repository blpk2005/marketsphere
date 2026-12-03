import Seller from "./seller.model.js";
import Subscription from "../subscriptions/subscription.model.js";

export const requireApprovedSeller = async (req, res, next) => {
    try {
        const seller = await Seller.findOne({
            user: req.user._id,
            status: "approved",
        }).populate("plan", "name limits features isActive");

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

export const requirePlanFeature = (featureKey) => async (req, res, next) => {
    try {
        let plan = req.seller?.plan;

        if (!plan || !plan.features) {
            const sub = await Subscription.findOne({
                seller: req.seller._id,
                status: "active",
            })
                .populate("plan", "name limits features isActive")
                .lean();
            plan = sub?.plan || null;
        }

        if (plan && plan.features?.[featureKey] === false) {
            return res.status(403).json({
                success: false,
                message: `Your ${plan.name} plan does not include ${featureKey}. Upgrade your seller plan to unlock this feature.`,
            });
        }

        next();
    } catch (error) {
        next(error);
    }
};
