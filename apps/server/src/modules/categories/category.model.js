import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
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
            default: "",
        },

        image: {
            type: String,
            default: "",
        },

        parentCategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        approvalStatus: {
            type: String,
            enum: ["approved", "pending", "rejected"],
            default: "approved",
        },

        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seller",
            default: null,
        },
    },
    { timestamps: true }
);



const Category = mongoose.model("Category", categorySchema);

export default Category;