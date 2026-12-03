import { api } from "../lib/api.js";
import {
    createIdempotencyKey,
    getAnalyticsSessionId,
} from "../lib/utils.js";

const cleanParams = (params = {}) =>
    Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) => value !== undefined && value !== null && value !== ""
        )
    );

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

    async getSellerAnalytics(params = {}) {
        const { data } = await api.get("/seller/analytics", {
            params: cleanParams(params),
        });
        return data.data;
    },

    async getAdminAnalytics(params = {}) {
        const { data } = await api.get("/admin/analytics", {
            params: cleanParams(params),
        });
        return data.data;
    },
};
