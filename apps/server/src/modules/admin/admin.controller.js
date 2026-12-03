import mongoose from "mongoose";
import { z } from "zod";
import { Seller, User, Product, Category, Order } from "../index.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

const reviewSellerSchema = z.object({
    action: z.enum(["approve", "reject"]),
});

const reviewProductSchema = z.object({
    action: z.enum(["approve", "reject"]),
    rejectionReason: z.string().trim().max(500).optional(),
});

const sellerStatusSchema = z.object({
    status: z.enum(["approved", "suspended"]),
});

const userStatusSchema = z.object({
    isActive: z.boolean(),
});

const parsePagination = (query) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    return { page, limit, skip: (page - 1) * limit };
};

export const listSellerApplications = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);

        const [sellers, total] = await Promise.all([
            Seller.find({ status: "pending" })
                .populate("user", "name email createdAt")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Seller.countDocuments({ status: "pending" }),
        ]);

        res.json({
            success: true,
            sellers,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const listSellers = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const filter = {};

        if (
            req.query.status &&
            ["pending", "approved", "suspended", "rejected"].includes(
                req.query.status
            )
        ) {
            filter.status = req.query.status;
        }

        const [sellers, total] = await Promise.all([
            Seller.find(filter)
                .populate("user", "name email isActive createdAt")
                .populate("plan", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Seller.countDocuments(filter),
        ]);

        res.json({
            success: true,
            sellers,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const reviewSellerApplication = async (req, res, next) => {
    try {
        assertValidObjectId(req.params.id, "seller application ID");

        const validation = reviewSellerSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Action must be approve or reject",
                errors: validation.error.flatten(),
            });
        }

        const { action } = validation.data;
        const session = await mongoose.startSession();
        let seller;

        try {
            await session.withTransaction(async () => {
                seller = await Seller.findOne({
                    _id: req.params.id,
                    status: "pending",
                }).session(session);

                if (!seller) {
                    throw createError("Pending seller application not found", 404);
                }

                const user = await User.findById(seller.user).session(session);

                if (!user) {
                    throw createError("Seller user account not found", 404);
                }

                if (action === "approve") {
                    seller.status = "approved";
                    user.role = "seller";
                } else {
                    seller.status = "rejected";
                    // The user remains a buyer and can apply again
                }

                await seller.save({ session });
                await user.save({ session });
            });
        } finally {
            await session.endSession();
        }

        res.json({
            success: true,
            message: `Seller application ${action}d successfully`,
            seller,
        });
    } catch (error) {
        next(error);
    }
};

export const updateSellerStatus = async (req, res, next) => {
    try {
        assertValidObjectId(req.params.id, "seller ID");

        const validation = sellerStatusSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller status",
                errors: validation.error.flatten(),
            });
        }

        const seller = await Seller.findById(req.params.id);
        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found",
            });
        }

        if (!["approved", "suspended"].includes(seller.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${seller.status} to ${validation.data.status}`,
            });
        }

        seller.status = validation.data.status;
        await seller.save();

        res.json({
            success: true,
            message: `Seller status updated to ${seller.status}`,
            seller,
        });
    } catch (error) {
        next(error);
    }
};

export const listUsers = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const filter = {};

        if (
            typeof req.query.role === "string" &&
            ["buyer", "seller", "admin"].includes(req.query.role)
        ) {
            filter.role = req.query.role;
        }

        if (typeof req.query.status === "string") {
            if (req.query.status === "active") {
                filter.isActive = true;
            } else if (req.query.status === "inactive") {
                filter.isActive = false;
            }
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const escaped = req.query.search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regex = new RegExp(escaped, "i");
            filter.$or = [{ name: regex }, { email: regex }];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("name email role isActive avatar isEmailVerified createdAt")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(filter),
        ]);

        let sellerByUserId = new Map();
        if (users.length > 0) {
            const userIds = users.map((u) => u._id);
            const sellers = await Seller.find({ user: { $in: userIds } })
                .select("user storeName slug logo status")
                .lean();
            sellerByUserId = new Map(
                sellers.map((s) => [String(s.user), s])
            );
        }

        const enrichedUsers = users.map((user) => ({
            ...user,
            sellerProfile: sellerByUserId.get(String(user._id)) || null,
        }));

        res.json({
            success: true,
            users: enrichedUsers,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateUserStatus = async (req, res, next) => {
    try {
        assertValidObjectId(req.params.id, "user ID");

        const validation = userStatusSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid user status payload",
                errors: validation.error.flatten(),
            });
        }

        const session = await mongoose.startSession();
        let user;

        try {
            await session.withTransaction(async () => {
                user = await User.findById(req.params.id).session(session);
                if (!user) {
                    throw createError("User not found", 404);
                }

                if (user.role === "admin") {
                    throw createError(
                        "Admin accounts cannot be deactivated via this endpoint",
                        403
                    );
                }

                user.isActive = validation.data.isActive;
                await user.save({ session });

                if (!user.isActive && user.role === "seller") {
                    await Seller.updateOne(
                        { user: user._id, status: "approved" },
                        { $set: { status: "suspended" } },
                        { session }
                    );
                }
            });
        } finally {
            await session.endSession();
        }

        res.json({
            success: true,
            message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const listPendingProducts = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);

        const [products, total] = await Promise.all([
            Product.find({ status: "pending" })
                .populate("seller", "storeName slug")
                .populate("category", "name slug isActive approvalStatus")
                .populate("categories", "name slug isActive approvalStatus")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Product.countDocuments({ status: "pending" }),
        ]);

        res.json({
            success: true,
            products,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const reviewProduct = async (req, res, next) => {
    try {
        assertValidObjectId(req.params.id, "product ID");

        const validation = reviewProductSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid product review payload",
                errors: validation.error.flatten(),
            });
        }

        const { action, rejectionReason } = validation.data;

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
            action === "reject"
                ? rejectionReason || "Listing rejected by admin"
                : "";

        await product.save();

        if (action === "approve") {
            const catIds = [
                ...(Array.isArray(product.categories)
                    ? product.categories
                    : []),
                ...(product.category ? [product.category] : []),
            ];
            if (catIds.length > 0) {
                await Category.updateMany(
                    { _id: { $in: catIds }, approvalStatus: "pending" },
                    {
                        $set: {
                            approvalStatus: "approved",
                            isActive: true,
                        },
                    }
                );
            }
        }

        res.json({
            success: true,
            message: `Product ${action}d successfully`,
            product,
        });
    } catch (error) {
        next(error);
    }
};

const ORDER_STATUS_VALUES = [
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "partially_cancelled",
    "cancelled",
];

const PAYMENT_STATUS_VALUES = ["pending", "paid", "failed", "refunded"];

export const listOrders = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const filter = {};

        if (
            typeof req.query.orderStatus === "string" &&
            ORDER_STATUS_VALUES.includes(req.query.orderStatus)
        ) {
            filter.orderStatus = req.query.orderStatus;
        }

        if (
            typeof req.query.paymentStatus === "string" &&
            PAYMENT_STATUS_VALUES.includes(req.query.paymentStatus)
        ) {
            filter.paymentStatus = req.query.paymentStatus;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const escaped = req.query.search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.orderNumber = new RegExp(escaped, "i");
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .select("-idempotencyKey")
                .populate("buyer", "name email")
                .populate("items.seller", "storeName slug")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments(filter),
        ]);

        res.json({
            success: true,
            orders,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit) || 1,
            },
        });
    } catch (error) {
        next(error);
    }
};
