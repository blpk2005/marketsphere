import { api } from "../lib/api.js";
import {
    createIdempotencyKey,
    getAnalyticsSessionId,
} from "../lib/utils.js";

export const analyticsService = {
    /**
     * Non-blocking event ingestion matching POST /api/analytics/events.
     * Failures are swallowed so shopping flows are never interrupted.
     */
    async trackEvent({
        eventType,
        productId,
        categoryId,
        searchQuery,
        metadata,
        idempotencyKey = createIdempotencyKey(),
    }) {
        try {
            const sessionId = getAnalyticsSessionId();
            const payload = {
                eventType,
                idempotencyKey,
                sessionId,
                ...(productId ? { productId } : {}),
                ...(categoryId ? { categoryId } : {}),
                ...(searchQuery ? { searchQuery } : {}),
                ...(metadata ? { metadata } : {}),
            };
            const { data } = await api.post("/analytics/events", payload, {
                headers: { "x-session-id": sessionId },
            });
            return data;
        } catch {
            return null;
        }
    },

    async getSellerAnalytics() {
        const { data } = await api.get("/seller/analytics");
        return data.data;
    },

    async getAdminAnalytics() {
        const { data } = await api.get("/admin/analytics");
        return data.data;
    },
};
