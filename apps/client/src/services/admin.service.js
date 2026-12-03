import { api } from "../lib/api.js";

export const adminService = {
    async listSellerApplications(params = {}) {
        const { data } = await api.get("/admin/seller-applications", { params });
        return data;
    },

    async listSellers(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/admin/sellers", {
            params: cleanParams,
        });
        return data;
    },

    async listUsers(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/admin/users", {
            params: cleanParams,
        });
        return data;
    },

    async reviewSellerApplication(id, action) {
        const { data } = await api.patch(`/admin/seller-applications/${id}`, {
            action,
        });
        return data;
    },

    async updateSellerStatus(id, status) {
        const { data } = await api.patch(`/admin/sellers/${id}/status`, {
            status,
        });
        return data;
    },

    async updateUserStatus(id, isActive) {
        const { data } = await api.patch(`/admin/users/${id}/status`, {
            isActive,
        });
        return data;
    },

    async listPendingProducts(params = {}) {
        const { data } = await api.get("/admin/pending-products", { params });
        return data;
    },

    async reviewProduct(id, { action, rejectionReason }) {
        const { data } = await api.patch(`/admin/products/${id}/review`, {
            action,
            ...(rejectionReason ? { rejectionReason } : {}),
        });
        return data;
    },

    async listOrders(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/admin/orders", {
            params: cleanParams,
        });
        return data;
    },
};
