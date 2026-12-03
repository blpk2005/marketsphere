import mongoose from "mongoose";

const analyticsEventSchema = new mongoose.Schema(
    {
        eventType: {
            type: String,
            required: true,
            enum: [
                "product_impression",
                "product_view",
                "product_click",
                "search",
                "category_view",
                "filter",
                "filter_applied",
                "wishlist_add",
                "cart_add",
                "cart_remove",
                "checkout",
                "checkout_started",
                "purchase",
                "cancellation",
                "return",
            ],
            index: true,
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            default: null,
        },

        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seller",
            default: null,
            index: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        sessionId: {
            type: String,
            default: null,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null,
        },

        searchQuery: {
            type: String,
            default: "",
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        idempotencyKey: {
            type: String,
            required: true,
        },

        occurredAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
    },
    { timestamps: true }
);

// A repeated delivery of the same event must not create another record.
analyticsEventSchema.index(
    { idempotencyKey: 1 },
    { unique: true }
);

analyticsEventSchema.index({ seller: 1, eventType: 1, occurredAt: -1 });
analyticsEventSchema.index({ product: 1, eventType: 1, occurredAt: -1 });

const AnalyticsEvent = mongoose.model(
    "AnalyticsEvent",
    analyticsEventSchema
);

export default AnalyticsEvent;
