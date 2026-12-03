import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true,
        },
        alt: {
            type: String,
            default: "",
        },
    },
    { _id: false }
);

const variantSchema = new mongoose.Schema(
    {
        sku: {
            type: String,
            required: true,
            trim: true,
        },

        attributes: {
            type: Map,
            of: String,
            default: {},
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        compareAtPrice: {
            type: Number,
            min: 0,
        },

        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const productSchema = new mongoose.Schema(
    {
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seller",
            required: true,
            index: true,
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },

        categories: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Category",
            },
        ],

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },

        slug: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
            maxlength: 5000,
        },

        brand: {
            type: String,
            trim: true,
            default: "",
        },

        images: {
            type: [imageSchema],
            validate: {
                validator: (images) => images.length <= 10,
                message: "A product can have at most 10 images.",
            },
        },

        specifications: {
            type: Map,
            of: String,
            default: {},
        },

        variants: {
            type: [variantSchema],
            validate: {
                validator: (variants) => variants.length > 0,
                message: "A product must have at least one variant.",
            },
        },

        status: {
            type: String,
            enum: ["draft", "pending", "active", "rejected", "archived"],
            default: "draft",
        },

        rejectionReason: {
            type: String,
            default: "",
        },

        totalViews: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    { timestamps: true }
);

// A seller cannot create two products with the same slug.
productSchema.index(
    { seller: 1, slug: 1 },
    { unique: true }
);

// Useful for catalogue filtering and seller dashboards.
productSchema.index({ category: 1, status: 1 });
productSchema.index({ categories: 1, status: 1 });
productSchema.index({ seller: 1, status: 1 });
productSchema.index({ name: "text", description: "text", brand: "text" });

const Product = mongoose.model("Product", productSchema);

export default Product;