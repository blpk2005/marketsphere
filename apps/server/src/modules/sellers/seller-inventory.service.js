import mongoose from "mongoose";
import Product from "../products/product.model.js";
import InventoryHistory from "../inventory/inventory-history.model.js";
import { assertValidObjectId, createError } from "../../utils/appError.js";

export const adjustSellerInventory = async ({
    sellerId,
    userId,
    productId,
    variantId,
    change,
    note = "",
}) => {
    assertValidObjectId(productId, "product ID");
    assertValidObjectId(variantId, "variant ID");

    if (!Number.isInteger(change) || change === 0) {
        throw createError("Stock change must be a non-zero integer.", 400);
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
                throw createError("Product not found for this seller.", 404);
            }

            const variant = product.variants.id(variantId);

            if (!variant) {
                throw createError("Product variant not found.", 404);
            }

            const previousStock = variant.stock;
            const newStock = previousStock + change;

            if (newStock < 0) {
                throw createError("Stock cannot be negative.", 400);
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
                throw createError(
                    "Stock changed concurrently. Please retry.",
                    409
                );
            }

            await InventoryHistory.create(
                [
                    {
                        product: productId,
                        variantId,
                        seller: sellerId,
                        changeType:
                            change > 0 ? "restock" : "manual_adjustment",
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
