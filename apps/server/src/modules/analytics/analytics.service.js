import AnalyticsEvent from "./analytics-event.model.js";
import Product from "../products/product.model.js";
import Category from "../categories/category.model.js";
import Seller from "../sellers/seller.model.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

const EVENT_TYPE_ALIASES = {
    filter: "filter_applied",
    checkout: "checkout_started",
};

export const normalizeEventType = (eventType) =>
    EVENT_TYPE_ALIASES[eventType] || eventType;

export const trackEvent = async ({
    eventType,
    productId,
    categoryId,
    searchQuery,
    metadata,
    idempotencyKey,
    userId,
    sessionId,
}) => {
    let product = null;
    let category = null;

    if (productId) {
        assertValidObjectId(productId, "product ID");

        product = await Product.findOne({
            _id: productId,
            status: "active",
        }).select("_id seller category");

        if (!product) {
            throw createError("Product not found.", 404);
        }

        const approvedSeller = await Seller.exists({
            _id: product.seller,
            status: "approved",
        });

        if (!approvedSeller) {
            throw createError("Product not found.", 404);
        }
    }

    if (categoryId) {
        assertValidObjectId(categoryId, "category ID");

        category = await Category.findOne({
            _id: categoryId,
            isActive: true,
        }).select("_id");

        if (!category) {
            throw createError("Category not found.", 404);
        }
    }

    const canonicalEventType = normalizeEventType(eventType);

    try {
        const event = await AnalyticsEvent.create({
            eventType: canonicalEventType,
            product: product?._id,
            seller: product?.seller,
            category: category?._id,
            searchQuery: searchQuery?.trim(),
            metadata,
            idempotencyKey,
            user: userId || undefined,
            sessionId: sessionId || undefined,
            occurredAt: new Date(),
        });

        if (canonicalEventType === "product_view" && product) {
            await Product.updateOne(
                { _id: product._id },
                { $inc: { totalViews: 1 } }
            );
        }

        return { event, duplicate: false };
    } catch (error) {
        if (error.code === 11000) {
            return { event: null, duplicate: true };
        }

        throw error;
    }
};
