
import AnalyticsEvent from "./analytics-event.model.js";
import Product from "../products/product.model.js";
import Category from "../categories/category.model.js";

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
        product = await Product.findOne({
            _id: productId,
            status: "active",
            isActive: true,
        }).select("_id seller category");

        if (!product) {
            const error = new Error("Product not found.");
            error.status = 404;
            throw error;
        }
    }

    if (categoryId) {
        category = await Category.findOne({
            _id: categoryId,
            isActive: true,
        }).select("_id");

        if (!category) {
            const error = new Error("Category not found.");
            error.statusCode = 404;
            throw error;
        }
    }

    try {
        const event = await AnalyticsEvent.create({
            eventType,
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

        if (eventType === "product_view" && product) {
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
