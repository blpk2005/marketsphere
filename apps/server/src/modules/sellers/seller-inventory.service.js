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

const ALLOWED_CHANGE_TYPES = [
    "initial_stock",
    "restock",
    "sale",
    "cancellation",
    "return",
    "manual_adjustment",
];

export const getSellerInventoryHistory = async (
    sellerId,
    { page = 1, limit = 20, productId, changeType } = {}
) => {
    const query = { seller: sellerId };

    if (productId !== undefined && productId !== "") {
        if (typeof productId !== "string") {
            throw createError("Invalid productId filter.", 400);
        }
        assertValidObjectId(productId, "product ID");
        query.product = productId;
    }

    if (changeType !== undefined && changeType !== "") {
        if (
            typeof changeType !== "string" ||
            !ALLOWED_CHANGE_TYPES.includes(changeType)
        ) {
            throw createError("Invalid inventory changeType filter.", 400);
        }
        query.changeType = changeType;
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [entries, total] = await Promise.all([
        InventoryHistory.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(safeLimit)
            .populate("product", "name variants._id variants.sku")
            .populate("performedBy", "name email role")
            .lean(),
        InventoryHistory.countDocuments(query),
    ]);

    const history = entries.map((entry) => {
        const matchedVariant = (entry.product?.variants || []).find(
            (v) => String(v._id) === String(entry.variantId)
        );
        return {
            _id: entry._id,
            productId: entry.product?._id || entry.product,
            productName: entry.product?.name || "Deleted Product",
            variantId: entry.variantId,
            sku: matchedVariant?.sku || "—",
            changeType: entry.changeType,
            previousStock: entry.previousStock,
            changedQuantity: entry.changedQuantity,
            newStock: entry.newStock,
            reference: entry.reference,
            note: entry.note || "",
            performedBy: entry.performedBy
                ? {
                      _id: entry.performedBy._id,
                      name: entry.performedBy.name,
                      role: entry.performedBy.role,
                  }
                : null,
            createdAt: entry.createdAt,
        };
    });

    return {
        history,
        pagination: {
            total,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.ceil(total / safeLimit) || 1,
        },
    };
};
