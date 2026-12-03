import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import {
    mergeVariantsPreservingIds,
    getProducts,
    updateProductStatus,
} from "../src/modules/products/product.service.js";
import {
    deriveOrderStatus,
    sanitizeOrderForSeller,
} from "../src/modules/sellers/seller-order.service.js";
import { applyAsSeller } from "../src/modules/sellers/seller.service.js";
import {
    protect,
    optionalProtect,
} from "../src/modules/auth/auth.middleware.js";

import Product from "../src/modules/products/product.model.js";
import Seller from "../src/modules/sellers/seller.model.js";
import Category from "../src/modules/categories/category.model.js";
import Subscription from "../src/modules/subscriptions/subscription.model.js";
import User from "../src/modules/users/user.model.js";

describe("Product helpers and validations", () => {
    it("preserves variant _id when matched by _id or sku", () => {
        const id1 = new mongoose.Types.ObjectId();
        const id2 = new mongoose.Types.ObjectId();

        const merged = mergeVariantsPreservingIds(
            [
                { _id: id1, sku: "SKU-1", price: 100 },
                { _id: id2, sku: "SKU-2", price: 200 },
            ],
            [
                { _id: String(id1), sku: "SKU-1-NEW", price: 110 },
                { sku: "SKU-2", price: 220 },
                { sku: "SKU-3", price: 300 },
            ]
        );

        assert.equal(String(merged[0]._id), String(id1));
        assert.equal(String(merged[1]._id), String(id2));
        assert.equal(merged[2]._id, undefined);
    });

    it("rejects invalid price filters and builds $elemMatch with approved sellers", async (t) => {
        const sellerId = new mongoose.Types.ObjectId();
        const categoryId = new mongoose.Types.ObjectId();

        t.mock.method(Seller, "find", () => ({
            distinct: async () => [sellerId],
        }));
        t.mock.method(Category, "find", () => ({
            distinct: async () => [categoryId],
        }));

        await assert.rejects(
            () => getProducts({ minPrice: "not-a-number" }),
            (err) => err.status === 400
        );

        await assert.rejects(
            () => getProducts({ minPrice: 500, maxPrice: 100 }),
            (err) => err.status === 400
        );

        let capturedFilter;
        t.mock.method(Product, "find", (filter) => {
            capturedFilter = filter;
            return {
                populate() {
                    return this;
                },
                sort() {
                    return this;
                },
                skip() {
                    return this;
                },
                limit() {
                    return this;
                },
                lean: async () => [],
            };
        });
        t.mock.method(Product, "countDocuments", async () => 0);

        await getProducts({ minPrice: "100", maxPrice: "500" });

        assert.deepEqual(capturedFilter.variants, {
            $elemMatch: {
                isActive: true,
                price: { $gte: 100, $lte: 500 },
            },
        });
        assert.deepEqual(capturedFilter.seller, { $in: [sellerId] });
    });

    it("blocks un-archiving when seller is at maxProducts plan limit", async (t) => {
        const userId = new mongoose.Types.ObjectId();
        const sellerId = new mongoose.Types.ObjectId();
        const productId = new mongoose.Types.ObjectId();

        t.mock.method(Seller, "findOne", async () => ({
            _id: sellerId,
            status: "approved",
        }));
        t.mock.method(Product, "findOne", async () => ({
            _id: productId,
            seller: sellerId,
            status: "archived",
        }));
        t.mock.method(Subscription, "findOne", () => ({
            populate: async () => ({
                plan: {
                    name: "Free",
                    isActive: true,
                    limits: { maxProducts: 10 },
                },
            }),
        }));
        t.mock.method(Product, "countDocuments", async () => 10);

        await assert.rejects(
            () => updateProductStatus(userId, productId, "pending"),
            (err) => err.status === 403
        );
    });
});

describe("Seller order status derivation and isolation", () => {
    it("derives orderStatus accurately from item fulfillment statuses", () => {
        assert.equal(
            deriveOrderStatus([
                { fulfillmentStatus: "cancelled" },
                { fulfillmentStatus: "cancelled" },
            ]),
            "cancelled"
        );
        assert.equal(
            deriveOrderStatus([
                { fulfillmentStatus: "cancelled" },
                { fulfillmentStatus: "delivered" },
            ]),
            "partially_cancelled"
        );
        assert.equal(
            deriveOrderStatus([
                { fulfillmentStatus: "delivered" },
                { fulfillmentStatus: "delivered" },
            ]),
            "delivered"
        );
        assert.equal(
            deriveOrderStatus([
                { fulfillmentStatus: "processing" },
                { fulfillmentStatus: "pending" },
            ]),
            "processing"
        );
    });

    it("strips idempotencyKey and other sellers' totals from seller orders", () => {
        const sellerA = new mongoose.Types.ObjectId();
        const sellerB = new mongoose.Types.ObjectId();

        const sanitized = sanitizeOrderForSeller(
            {
                _id: "order-1",
                orderNumber: "MS-1234",
                buyer: { name: "Alice" },
                shippingAddress: { city: "NYC" },
                paymentMethod: "simulated",
                paymentStatus: "paid",
                orderStatus: "confirmed",
                subtotal: 1000,
                totalAmount: 1000,
                idempotencyKey: "secret-key",
                items: [
                    { seller: sellerA, lineTotal: 300 },
                    { seller: sellerB, lineTotal: 700 },
                ],
            },
            sellerA
        );

        assert.equal(sanitized.items.length, 1);
        assert.equal(sanitized.sellerSubtotal, 300);
        assert.equal("idempotencyKey" in sanitized, false);
        assert.equal("totalAmount" in sanitized, false);
        assert.equal("subtotal" in sanitized, false);
    });
});

describe("Seller application and auth middleware", () => {
    it("blocks re-application for pending/approved sellers", async (t) => {
        const userId = new mongoose.Types.ObjectId();
        t.mock.method(User, "findById", async () => ({
            _id: userId,
            role: "buyer",
            isActive: true,
        }));
        t.mock.method(Seller, "findOne", async () => ({
            _id: new mongoose.Types.ObjectId(),
            status: "pending",
        }));

        await assert.rejects(
            () => applyAsSeller(userId, { storeName: "New Store" }),
            (err) => err.status === 409
        );
    });

    it("optionalProtect proceeds anonymously without token and attaches user when valid", async (t) => {
        const previousSecret = process.env.JWT_SECRET;
        process.env.JWT_SECRET = "test-secret";

        try {
            let calledNext = false;
            const anonReq = { cookies: {} };
            await optionalProtect(anonReq, {}, () => {
                calledNext = true;
            });
            assert.equal(calledNext, true);
            assert.equal(anonReq.user, undefined);

            const userId = new mongoose.Types.ObjectId();
            const token = jwt.sign({ sub: String(userId) }, "test-secret", {
                algorithm: "HS256",
            });
            t.mock.method(User, "findById", async () => ({
                _id: userId,
                role: "buyer",
                isActive: true,
            }));

            const authReq = { cookies: { marketsphere_token: token } };
            let authNext = false;
            await protect(authReq, {}, () => {
                authNext = true;
            });
            assert.equal(authNext, true);
            assert.equal(String(authReq.user._id), String(userId));
        } finally {
            process.env.JWT_SECRET = previousSecret;
        }
    });
});
