
import mongoose from "mongoose";

import {
    Product,
    Seller,
    Category,
    Subscription,
} from "../index.js";

const makeSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

const createError = (message, status = 400) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

const getApprovedSeller = async (userId) => {
    const seller = await Seller.findOne({ user: userId });

    if (!seller) {
        throw createError("Seller profile not found", 404);
    }

    if (seller.status !== "approved") {
        throw createError("Your seller account is not approved", 403);
    }

    return seller;
};

const validateSubscriptionLimit = async (seller, imageCount) => {
    const subscription = await Subscription.findOne({
        seller: seller._id,
        status: "active",
    }).populate("plan");

    if (!subscription || !subscription.plan || !subscription.plan.isActive) {
        throw createError("No active seller subscription found", 403);
    }

    const plan = subscription.plan;

    const productCount = await Product.countDocuments({
        seller: seller._id,
        status: { $ne: "archived" },
    });

    if (productCount >= plan.limits.maxProducts) {
        throw createError(
            `Your ${plan.name} plan allows only ${plan.limits.maxProducts} products`,
            403
        );
    }

    if (imageCount > plan.limits.maxImagesPerProduct) {
        throw createError(
            `Your plan allows only ${plan.limits.maxImagesPerProduct} images per product`,
            400
        );
    }
};

const validateCategory = async (categoryId) => {
    if (!mongoose.isValidObjectId(categoryId)) {
        throw createError("Invalid category ID");
    }

    const category = await Category.findOne({
        _id: categoryId,
        isActive: true,
    });

    if (!category) {
        throw createError("Category not found or inactive", 404);
    }

    return category;
};

export const createProduct = async (userId, data) => {
    const seller = await getApprovedSeller(userId);

    await validateCategory(data.category);
    await validateSubscriptionLimit(seller, data.images.length);

    const slug = makeSlug(data.name);

    const duplicate = await Product.findOne({
        seller: seller._id,
        slug,
    });

    if (duplicate) {
        throw createError(
            "You already have a product with a similar name",
            409
        );
    }

    const product = await Product.create({
        ...data,
        seller: seller._id,
        slug,
        status: "pending",
    });

    return product;
};

export const getProducts = async (query) => {
    const {
        search,
        category,
        minPrice,
        maxPrice,
        sort = "newest",
        page = 1,
        limit = 12,
    } = query;

    const filter = { status: "active" };

    if (search) {
        filter.$text = { $search: search };
    }

    if (category && mongoose.isValidObjectId(category)) {
        filter.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        filter["variants.price"] = {};

        if (minPrice !== undefined) {
            filter["variants.price"].$gte = Number(minPrice);
        }

        if (maxPrice !== undefined) {
            filter["variants.price"].$lte = Number(maxPrice);
        }
    }

    const sortOptions = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        price_low: { "variants.price": 1 },
        price_high: { "variants.price": -1 },
        name: { name: 1 },
    };

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const [products, total] = await Promise.all([
        Product.find(filter)
            .populate("category", "name slug")
            .populate({
                path: "seller",
                select: "storeName slug logo",
            })
            .sort(sortOptions[sort] || sortOptions.newest)
            .skip((pageNumber - 1) * pageSize)
            .limit(pageSize)
            .lean(),

        Product.countDocuments(filter),
    ]);

    return {
        products,
        pagination: {
            total,
            page: pageNumber,
            limit: pageSize,
            totalPages: Math.ceil(total / pageSize),
            hasNextPage: pageNumber * pageSize < total,
        },
    };
};

export const getProductById = async (productId) => {
    if (!mongoose.isValidObjectId(productId)) {
        throw createError("Invalid product ID");
    }

    const product = await Product.findOne({
        _id: productId,
        status: "active",
    })
        .populate("category", "name slug")
        .populate("seller", "storeName slug logo description");

    if (!product) {
        throw createError("Product not found", 404);
    }

    return product;
};

export const getProductBySlug = async (slug) => {
    const product = await Product.findOne({
        slug,
        status: "active",
    })
        .populate("category", "name slug")
        .populate("seller", "storeName slug logo description");

    if (!product) {
        throw createError("Product not found", 404);
    }

    return product;
};

export const getSellerProducts = async (userId, query) => {
    const seller = await getApprovedSeller(userId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));

    const filter = { seller: seller._id };

    if (query.status) {
        filter.status = query.status;
    }

    const [products, total] = await Promise.all([
        Product.find(filter)
            .populate("category", "name slug")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit),

        Product.countDocuments(filter),
    ]);

    return {
        products,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const updateProduct = async (userId, productId, data) => {
    const seller = await getApprovedSeller(userId);

    const product = await Product.findOne({
        _id: productId,
        seller: seller._id,
    });

    if (!product) {
        throw createError("Product not found or access denied", 404);
    }

    if (data.category) {
        await validateCategory(data.category);
    }

    if (
        data.images &&
        data.images.length > 0
    ) {
        const subscription = await Subscription.findOne({
            seller: seller._id,
            status: "active",
        }).populate("plan");

        if (
            !subscription?.plan ||
            data.images.length > subscription.plan.limits.maxImagesPerProduct
        ) {
            throw createError("Your plan's image limit has been exceeded", 400);
        }
    }

    if (data.name) {
        const newSlug = makeSlug(data.name);

        const duplicate = await Product.findOne({
            seller: seller._id,
            slug: newSlug,
            _id: { $ne: product._id },
        });

        if (duplicate) {
            throw createError("Another product already uses this name", 409);
        }

        product.slug = newSlug;
    }

    Object.assign(product, data);

    // A seller cannot approve their own listing.
    if (product.status === "active") {
        product.status = "pending";
    }

    await product.save();

    return product;
};

export const updateProductStatus = async (
    userId,
    productId,
    status
) => {
    const seller = await getApprovedSeller(userId);

    const product = await Product.findOneAndUpdate(
        {
            _id: productId,
            seller: seller._id,
        },
        { $set: { status } },
        { new: true, runValidators: true }
    );

    if (!product) {
        throw createError("Product not found or access denied", 404);
    }

    return product;
};

export const archiveProduct = async (userId, productId) => {
    return updateProductStatus(userId, productId, "archived");
};
