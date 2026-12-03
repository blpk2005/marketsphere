import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import {
    Product,
    Seller,
    Category,
    Subscription,
} from "../index.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

export const makeSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

/**
 * Preserves existing variant subdocument _ids across product updates when
 * matched by _id or sku, avoiding orphaned Cart/InventoryHistory references.
 */
export const mergeVariantsPreservingIds = (
    existingVariants = [],
    incomingVariants = []
) => {
    const byId = new Map(
        existingVariants.map((variant) => [String(variant._id), variant])
    );
    const bySku = new Map(
        existingVariants.map((variant) => [variant.sku, variant])
    );

    return incomingVariants.map((incoming) => {
        const match =
            (incoming._id && byId.get(String(incoming._id))) ||
            bySku.get(incoming.sku);

        if (match) {
            return {
                ...incoming,
                _id: match._id,
            };
        }

        const { _id, ...rest } = incoming;
        return rest;
    });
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

const getActiveSubscriptionPlan = async (sellerId) => {
    const subscription = await Subscription.findOne({
        seller: sellerId,
        status: "active",
    }).populate("plan");

    if (!subscription || !subscription.plan || !subscription.plan.isActive) {
        throw createError("No active seller subscription found", 403);
    }

    return subscription.plan;
};

const validateProductCountLimit = async (seller, excludeProductId = null) => {
    const plan = await getActiveSubscriptionPlan(seller._id);

    const filter = {
        seller: seller._id,
        status: { $ne: "archived" },
    };
    if (excludeProductId) {
        filter._id = { $ne: excludeProductId };
    }

    const productCount = await Product.countDocuments(filter);

    if (productCount >= plan.limits.maxProducts) {
        throw createError(
            `Your ${plan.name} plan allows only ${plan.limits.maxProducts} products`,
            403
        );
    }

    return plan;
};

const validateSubscriptionLimit = async (seller, imageCount) => {
    const plan = await validateProductCountLimit(seller);

    if (imageCount > plan.limits.maxImagesPerProduct) {
        throw createError(
            `Your plan allows only ${plan.limits.maxImagesPerProduct} images per product`,
            400
        );
    }
};

const validateCategoriesAndResolve = async ({
    category,
    categories,
    customCategoryName,
    sellerId,
    allowCategoryIds = [],
}) => {
    const rawIds = [
        ...(Array.isArray(categories) ? categories : []),
        ...(category ? [category] : []),
    ];

    const uniqueIds = [];
    const seen = new Set();
    for (const rawId of rawIds) {
        const idStr = String(rawId || "").trim();
        if (!idStr || seen.has(idStr)) continue;
        assertValidObjectId(idStr, "category ID");
        seen.add(idStr);
        uniqueIds.push(idStr);
    }

    let foundCategories = [];
    if (uniqueIds.length > 0) {
        foundCategories = await Category.find({
            _id: { $in: uniqueIds },
            $or: [
                { isActive: true },
                { approvalStatus: "pending", requestedBy: sellerId },
                ...(allowCategoryIds.length
                    ? [{ _id: { $in: allowCategoryIds } }]
                    : []),
            ],
        });

        if (foundCategories.length !== uniqueIds.length) {
            throw createError("Category not found or inactive", 404);
        }
    }

    const trimmedCustom = String(customCategoryName || "").trim();
    if (trimmedCustom) {
        const customSlug = makeSlug(trimmedCustom);
        if (!customSlug) {
            throw createError(
                "Custom category name must contain alphanumeric characters",
                400
            );
        }

        const escapedName = trimmedCustom.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );
        let customCategory = await Category.findOne({
            $or: [
                { slug: customSlug },
                { name: new RegExp(`^${escapedName}$`, "i") },
            ],
        });

        if (customCategory) {
            if (customCategory.approvalStatus === "rejected") {
                customCategory.approvalStatus = "pending";
                customCategory.isActive = false;
                customCategory.requestedBy = sellerId;
                await customCategory.save();
            }
        } else {
            customCategory = await Category.create({
                name: trimmedCustom,
                slug: customSlug,
                isActive: false,
                approvalStatus: "pending",
                requestedBy: sellerId,
            });
        }

        if (!seen.has(String(customCategory._id))) {
            seen.add(String(customCategory._id));
            uniqueIds.push(String(customCategory._id));
            foundCategories.push(customCategory);
        }
    }

    if (uniqueIds.length === 0) {
        throw createError("At least one category is required", 400);
    }

    const firstActive = foundCategories.find((c) => c.isActive);
    const primaryCategory = firstActive
        ? firstActive._id
        : uniqueIds[0];

    return {
        category: primaryCategory,
        categories: uniqueIds,
    };
};

const resolveUniqueProductSlug = async (
    sellerId,
    name,
    excludeProductId = null
) => {
    const baseSlug = makeSlug(name);

    if (!baseSlug) {
        throw createError(
            "Product name must contain alphanumeric characters",
            400
        );
    }

    const sellerDuplicate = await Product.findOne({
        seller: sellerId,
        slug: baseSlug,
        ...(excludeProductId ? { _id: { $ne: excludeProductId } } : {}),
    });

    if (sellerDuplicate) {
        throw createError(
            excludeProductId
                ? "Another product already uses this name"
                : "You already have a product with a similar name",
            409
        );
    }

    const globalDuplicate = await Product.exists({
        slug: baseSlug,
        ...(excludeProductId ? { _id: { $ne: excludeProductId } } : {}),
    });

    if (!globalDuplicate) {
        return baseSlug;
    }

    return `${baseSlug}-${randomUUID().slice(0, 6)}`;
};

export const createProduct = async (userId, data) => {
    const seller = await getApprovedSeller(userId);

    const resolvedCategories = await validateCategoriesAndResolve({
        category: data.category,
        categories: data.categories,
        customCategoryName: data.customCategoryName,
        sellerId: seller._id,
    });
    await validateSubscriptionLimit(seller, data.images.length);

    const slug = await resolveUniqueProductSlug(seller._id, data.name);
    const { customCategoryName: _ignored, ...restData } = data;

    const product = await Product.create({
        ...restData,
        ...resolvedCategories,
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

    const [approvedSellerIds, activeCategoryIds] = await Promise.all([
        Seller.find({ status: "approved" }).distinct("_id"),
        Category.find({ isActive: true }).distinct("_id"),
    ]);

    const filter = {
        status: "active",
        seller: { $in: approvedSellerIds },
    };

    if (search) {
        filter.$text = { $search: String(search).trim() };
    }

    if (category !== undefined && category !== "") {
        assertValidObjectId(category, "category ID");
        const isActiveCategory = activeCategoryIds.some(
            (id) => String(id) === String(category)
        );
        filter.$and = [
            {
                $or: [
                    { category: isActiveCategory ? category : null },
                    { categories: isActiveCategory ? category : null },
                ],
            },
        ];
    } else {
        filter.$and = [
            {
                $or: [
                    { category: { $in: activeCategoryIds } },
                    { categories: { $in: activeCategoryIds } },
                ],
            },
        ];
    }

    const hasMinPrice = minPrice !== undefined && minPrice !== "";
    const hasMaxPrice = maxPrice !== undefined && maxPrice !== "";

    if (hasMinPrice || hasMaxPrice) {
        const priceFilter = {};

        if (hasMinPrice) {
            const parsedMin = Number(minPrice);
            if (!Number.isFinite(parsedMin) || parsedMin < 0) {
                throw createError("Invalid minPrice filter", 400);
            }
            priceFilter.$gte = parsedMin;
        }

        if (hasMaxPrice) {
            const parsedMax = Number(maxPrice);
            if (!Number.isFinite(parsedMax) || parsedMax < 0) {
                throw createError("Invalid maxPrice filter", 400);
            }
            priceFilter.$lte = parsedMax;
        }

        if (
            priceFilter.$gte !== undefined &&
            priceFilter.$lte !== undefined &&
            priceFilter.$gte > priceFilter.$lte
        ) {
            throw createError("minPrice cannot be greater than maxPrice", 400);
        }

        filter.variants = {
            $elemMatch: {
                isActive: true,
                price: priceFilter,
            },
        };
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
            .populate("categories", "name slug isActive approvalStatus")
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
    assertValidObjectId(productId, "product ID");

    const product = await Product.findOne({
        _id: productId,
        status: "active",
    })
        .populate("category", "name slug isActive approvalStatus")
        .populate("categories", "name slug isActive approvalStatus")
        .populate("seller", "storeName slug logo description status");

    const hasActiveCategory = product
        ? product.categories?.length > 0
            ? product.categories.some((c) => c?.isActive !== false)
            : product.category?.isActive !== false
        : false;

    if (
        !product ||
        product.seller?.status !== "approved" ||
        !hasActiveCategory
    ) {
        throw createError("Product not found", 404);
    }

    return product;
};

export const getProductBySlug = async (slug) => {
    const product = await Product.findOne({
        slug,
        status: "active",
    })
        .populate("category", "name slug isActive approvalStatus")
        .populate("categories", "name slug isActive approvalStatus")
        .populate("seller", "storeName slug logo description status");

    const hasActiveCategory = product
        ? product.categories?.length > 0
            ? product.categories.some((c) => c?.isActive !== false)
            : product.category?.isActive !== false
        : false;

    if (
        !product ||
        product.seller?.status !== "approved" ||
        !hasActiveCategory
    ) {
        throw createError("Product not found", 404);
    }

    return product;
};

export const getSellerProducts = async (userId, query) => {
    const seller = await getApprovedSeller(userId);

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));

    const filter = { seller: seller._id };

    if (query.status !== undefined && query.status !== "") {
        const allowedStatuses = [
            "draft",
            "pending",
            "active",
            "rejected",
            "archived",
        ];
        if (
            typeof query.status !== "string" ||
            !allowedStatuses.includes(query.status)
        ) {
            throw createError("Invalid product status filter", 400);
        }
        filter.status = query.status;
    }

    const [products, total] = await Promise.all([
        Product.find(filter)
            .populate("category", "name slug isActive approvalStatus")
            .populate("categories", "name slug isActive approvalStatus")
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
    assertValidObjectId(productId, "product ID");

    const seller = await getApprovedSeller(userId);

    const product = await Product.findOne({
        _id: productId,
        seller: seller._id,
    });

    if (!product) {
        throw createError("Product not found or access denied", 404);
    }

    let resolvedCategories = null;
    if (data.category || data.categories || data.customCategoryName) {
        const existingCategoryIds = [
            ...(Array.isArray(product.categories) ? product.categories : []),
            ...(product.category ? [product.category] : []),
        ].map((id) => String(id));

        resolvedCategories = await validateCategoriesAndResolve({
            category: data.category,
            categories: data.categories,
            customCategoryName: data.customCategoryName,
            sellerId: seller._id,
            allowCategoryIds: existingCategoryIds,
        });
    }

    if (data.images && data.images.length > 0) {
        const plan = await getActiveSubscriptionPlan(seller._id);

        if (data.images.length > plan.limits.maxImagesPerProduct) {
            throw createError("Your plan's image limit has been exceeded", 400);
        }
    }

    if (data.name && data.name !== product.name) {
        product.slug = await resolveUniqueProductSlug(
            seller._id,
            data.name,
            product._id
        );
    }

    const { variants, customCategoryName: _ignored, ...restData } = data;
    Object.assign(product, restData, resolvedCategories || {});

    if (variants) {
        product.variants = mergeVariantsPreservingIds(
            product.variants,
            variants
        );
    }

    // A seller cannot approve their own listing.
    if (product.status === "active") {
        product.status = "pending";
    }

    await product.save();

    return product;
};

export const updateProductStatus = async (userId, productId, status) => {
    assertValidObjectId(productId, "product ID");

    const seller = await getApprovedSeller(userId);

    const product = await Product.findOne({
        _id: productId,
        seller: seller._id,
    });

    if (!product) {
        throw createError("Product not found or access denied", 404);
    }

    // Prevent bypassing maxProducts by archiving and un-archiving listings.
    if (product.status === "archived" && status !== "archived") {
        await validateProductCountLimit(seller, product._id);
    }

    product.status = status;
    await product.save();

    return product;
};

export const archiveProduct = async (userId, productId) => {
    return updateProductStatus(userId, productId, "archived");
};
