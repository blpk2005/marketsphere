import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seller",
            required: true,
            index: true,
        },

        plan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SellerPlan",
            required: true,
        },

        status: {
            type: String,
            enum: ["active", "cancelled", "expired", "pending"],
            default: "active",
        },

        startDate: {
            type: Date,
            required: true,
            default: Date.now,
        },

        endDate: {
            type: Date,
            default: null,
        },

        autoRenew: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

subscriptionSchema.index({ seller: 1, status: 1 });

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;