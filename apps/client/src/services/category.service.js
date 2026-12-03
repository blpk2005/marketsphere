import { api } from "../lib/api.js";

export const categoryService = {
    async listCategories({ includeInactive = false } = {}) {
        const { data } = await api.get("/categories", {
            params: includeInactive ? { includeInactive: "true" } : undefined,
        });
        return data.categories;
    },

    async createCategory(payload) {
        const { data } = await api.post("/categories", payload);
        return data;
    },

    async updateCategory(id, payload) {
        const { data } = await api.patch(`/categories/${id}`, payload);
        return data;
    },

    async reviewCategory(id, action) {
        const { data } = await api.patch(`/categories/${id}/review`, {
            action,
        });
        return data;
    },
};
