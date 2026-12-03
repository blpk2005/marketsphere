import mongoose from "mongoose";

const inventoryHistorySchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
            index: true,
        },

        variantId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },

        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seller",
            required: true,
            index: true,
        },

        changeType: {
            type: String,
            enum: [
                "initial_stock",
                "restock",
                "sale",
                "cancellation",
                "return",
                "manual_adjustment",
            ],
            required: true,
        },

        previousStock: {
            type: Number,
            required: true,
            min: 0,
        },

        changedQuantity: {
            type: Number,
            required: true,
        },

        newStock: {
            type: Number,
            required: true,
            min: 0,
        },

        reference: {
            type: mongoose.Schema.Types.ObjectId,
            default: null,
        },

        note: {
            type: String,
            default: "",
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

inventoryHistorySchema.index({ seller: 1, createdAt: -1 });
inventoryHistorySchema.index({ product: 1, variantId: 1, createdAt: -1 });

const InventoryHistory = mongoose.model(
    "InventoryHistory",
    inventoryHistorySchema
);

export default InventoryHistory;