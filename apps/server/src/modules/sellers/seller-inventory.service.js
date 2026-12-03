
import mongoose from "mongoose";
import Product from "../products/product.model.js";
import InventoryHistory from "../inventory/inventory-history.model.js";

export const adjustSellerInventory = async ({
    sellerId,
    userId,
    productId,
    variantId,
    change,
    note = "",
}) => {
    if (!Number.isInteger(change) || change === 0) {
        const error = new Error("Stock change must be a non-zero integer.");
        error.status = 400;
        throw error;
    }

    const session = await mongoose.startSession();

    try {
        let result;

        await session.withTransaction(async () => {
            const product = await Product.findOne({
                _id: productId,
                seller: sellerId,
            }).session(session);

            if (!product) {
                const error = new Error("Product not found for this seller.");
                error.statusCode = 404;
                throw error;
            }

            const variant = product.variants.id(variantId);

            if (!variant) {
                const error = new Error("Product variant not found.");
                error.statusCode = 404;
                throw error;
            }

            const previousStock = variant.stock;
            const newStock = previousStock + change;

            if (newStock < 0) {
                const error = new Error("Stock cannot be negative.");
                error.statusCode = 400;
                throw error;
            }

            // Compare the previous stock in the query to prevent
            // overwriting a concurrent stock update.
            const updateResult = await Product.updateOne(
                {
                    _id: productId,
                    seller: sellerId,
                    variants: {
                        $elemMatch: {
                            _id: variantId,
                            stock: previousStock,
                        },
                    },
                },
                {
                    $set: {
                        "variants.$.stock": newStock,
                    },
                },
                { session }
            );

            if (updateResult.modifiedCount !== 1) {
                const error = new Error(
                    "Stock changed concurrently. Please retry."
                );
                error.statusCode = 409;
                throw error;
            }

            await InventoryHistory.create(
                [
                    {
                        product: productId,
                        variantId,
                        seller: sellerId,
                        changeType: change > 0 ? "restock" : "manual_adjustment",
                        previousStock,
                        changedQuantity: change,
                        newStock,
                        note,
                        performedBy: userId,
                    },
                ],
                { session }
            );

            result = {
                productId,
                variantId,
                previousStock,
                changedQuantity: change,
                newStock,
            };
        });

        return result;
    } finally {
        await session.endSession();
    }
};
