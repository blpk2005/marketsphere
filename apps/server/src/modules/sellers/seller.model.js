import mongoose from "mongoose";

const sellerSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        storeName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        description: {
            type: String,
            maxlength: 1000,
            default: "",
        },

        logo: {
            type: String,
            default: "",
        },

        contactEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },

        phone: {
            type: String,
            trim: true,
        },

        address: {
            street: String,
            city: String,
            state: String,
            country: String,
            postalCode: String,
        },

        status: {
            type: String,
            enum: ["pending", "approved", "suspended", "rejected"],
            default: "pending",
        },

        plan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "SellerPlan",
        },

        joinedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);



const Seller = mongoose.model("Seller", sellerSchema);

export default Seller;