import mongoose from "mongoose";

const sellerPlanSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            enum: ["Free", "Pro", "Business"],
        },

        description: {
            type: String,
            default: "",
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        billingCycle: {
            type: String,
            enum: ["monthly", "yearly", "lifetime"],
            default: "monthly",
        },

        limits: {
            maxProducts: {
                type: Number,
                required: true,
                min: 1,
            },

            maxImagesPerProduct: {
                type: Number,
                default: 5,
                min: 1,
            },
        },

        features: {
            analytics: {
                type: Boolean,
                default: false,
            },

            prioritySupport: {
                type: Boolean,
                default: false,
            },
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const SellerPlan = mongoose.model("SellerPlan", sellerPlanSchema);

export default SellerPlan;