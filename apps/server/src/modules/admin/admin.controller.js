
import { Seller, User, Product } from "../index.js";

export const listSellerApplications = async (req, res, next) => {
    try {
        const sellers = await Seller.find({ status: "pending" })
            .populate("user", "name email createdAt")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            sellers,
        });
    } catch (error) {
        next(error);
    }
};

export const reviewSellerApplication = async (req, res, next) => {
    try {
        const { action } = req.body;

        if (!["approve", "reject"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be approve or reject",
            });
        }

        const seller = await Seller.findOne({
            _id: req.params.id,
            status: "pending",
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Pending seller application not found",
            });
        }

        const user = await User.findById(seller.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Seller user account not found",
            });
        }

        if (action === "approve") {
            seller.status = "approved";
            user.role = "seller";
        } else {
            seller.status = "rejected";
            // The user remains a buyer and can apply again
        }

        await seller.save();
        await user.save();

        res.json({
            success: true,
            message: `Seller application ${action}d successfully`,
            seller,
        });
    } catch (error) {
        next(error);
    }
};

export const listPendingProducts = async (req, res, next) => {
    try {
        const products = await Product.find({ status: "pending" })
            .populate("seller", "storeName slug")
            .populate("category", "name")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            products,
        });
    } catch (error) {
        next(error);
    }
};

export const reviewProduct = async (req, res, next) => {
    try {
        const { action, rejectionReason } = req.body;

        if (!["approve", "reject"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be approve or reject",
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            status: "pending",
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Pending product not found",
            });
        }

        product.status = action === "approve" ? "active" : "rejected";
        product.rejectionReason =
            action === "reject" ? (rejectionReason || "Listing rejected by admin") : "";

        await product.save();

        res.json({
            success: true,
            message: `Product ${action}d successfully`,
            product,
        });
    } catch (error) {
        next(error);
    }
};
