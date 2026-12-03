import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import { trackEventSchema } from "../src/modules/analytics/analytics.validation.js";
import {
    normalizeEventType,
    trackEvent,
} from "../src/modules/analytics/analytics.service.js";
import AnalyticsEvent from "../src/modules/analytics/analytics-event.model.js";
import Product from "../src/modules/products/product.model.js";
import Seller from "../src/modules/sellers/seller.model.js";

describe("Analytics validation and normalization", () => {
    const validProductId = new mongoose.Types.ObjectId().toString();

    it("accepts filter/checkout aliases and canonical names", () => {
        for (const eventType of [
            "filter",
            "filter_applied",
            "checkout",
            "checkout_started",
        ]) {
            const parsed = trackEventSchema.safeParse({
                eventType,
                idempotencyKey: "event-key-123456",
            });
            assert.equal(parsed.success, true, `Expected ${eventType} to pass`);
        }

        assert.equal(normalizeEventType("filter"), "filter_applied");
        assert.equal(normalizeEventType("checkout"), "checkout_started");
        assert.equal(normalizeEventType("product_view"), "product_view");
    });

    it("rejects malformed productId and missing searchQuery", () => {
        const badId = trackEventSchema.safeParse({
            eventType: "product_view",
            productId: "bad-id",
            idempotencyKey: "event-key-123456",
        });
        assert.equal(badId.success, false);

        const missingSearch = trackEventSchema.safeParse({
            eventType: "search",
            searchQuery: "   ",
            idempotencyKey: "event-key-123456",
        });
        assert.equal(missingSearch.success, false);
    });

    it("tracks product_view without non-existent isActive filter and increments totalViews", async (t) => {
        const sellerId = new mongoose.Types.ObjectId();
        let capturedProductQuery;
        let updatedViewsArgs;
        let createdPayload;

        t.mock.method(Product, "findOne", (query) => {
            capturedProductQuery = query;
            return {
                select: async () => ({
                    _id: new mongoose.Types.ObjectId(validProductId),
                    seller: sellerId,
                }),
            };
        });

        t.mock.method(Seller, "exists", async () => ({ _id: sellerId }));
        t.mock.method(AnalyticsEvent, "create", async (payload) => {
            createdPayload = payload;
            return payload;
        });
        t.mock.method(Product, "updateOne", async (filter, update) => {
            updatedViewsArgs = { filter, update };
            return { modifiedCount: 1 };
        });

        const result = await trackEvent({
            eventType: "product_view",
            productId: validProductId,
            idempotencyKey: "unique-view-12345",
        });

        assert.equal(result.duplicate, false);
        assert.deepEqual(capturedProductQuery, {
            _id: validProductId,
            status: "active",
        });
        assert.equal("isActive" in capturedProductQuery, false);
        assert.equal(createdPayload.eventType, "product_view");
        assert.deepEqual(updatedViewsArgs.update, { $inc: { totalViews: 1 } });
    });

    it("normalizes filter -> filter_applied when storing event and returns duplicate on 11000", async (t) => {
        let createdPayload;

        t.mock.method(AnalyticsEvent, "create", async (payload) => {
            if (createdPayload) {
                const dupErr = new Error("Duplicate");
                dupErr.code = 11000;
                throw dupErr;
            }
            createdPayload = payload;
            return payload;
        });

        const first = await trackEvent({
            eventType: "filter",
            idempotencyKey: "filter-key-12345",
        });
        assert.equal(first.duplicate, false);
        assert.equal(createdPayload.eventType, "filter_applied");

        const second = await trackEvent({
            eventType: "filter",
            idempotencyKey: "filter-key-12345",
        });
        assert.equal(second.duplicate, true);
        assert.equal(second.event, null);
    });
});
