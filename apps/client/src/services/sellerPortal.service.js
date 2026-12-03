import { api } from "../lib/api.js";

export const sellerPortalService = {
    async getDashboard() {
        const { data } = await api.get("/seller/dashboard");
        return data.data;
    },

    async getOrders(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/seller/orders", {
            params: cleanParams,
        });
        return data.data;
    },

    async updateOrderItemStatus({ orderId, itemId, status }) {
        const { data } = await api.patch(
            `/seller/orders/${orderId}/items/${itemId}/status`,
            { status }
        );
        return data;
    },

    async adjustInventory({ productId, variantId, change, note }) {
        const { data } = await api.post(
            `/seller/inventory/${productId}/${variantId}/adjust`,
            { change, note }
        );
        return data;
    },

    async getInventoryHistory(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/seller/inventory/history", {
            params: cleanParams,
        });
        return data.data;
    },

    async changePlan(planId) {
        const { data } = await api.post("/seller/plan", { planId });
        return data;
    },
};
