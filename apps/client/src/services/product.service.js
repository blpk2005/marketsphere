import { api } from "../lib/api.js";

export const productService = {
    async listProducts(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/products", { params: cleanParams });
        return data;
    },

    async getProductById(id) {
        const { data } = await api.get(`/products/${id}`);
        return data.product;
    },

    async getProductBySlug(slug) {
        const { data } = await api.get(`/products/slug/${slug}`);
        return data.product;
    },

    async listMyProducts(params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(
                ([, value]) =>
                    value !== undefined && value !== null && value !== ""
            )
        );
        const { data } = await api.get("/products/my-products", {
            params: cleanParams,
        });
        return data;
    },

    async createProduct(payload) {
        const { data } = await api.post("/products", payload);
        return data;
    },

    async updateProduct(id, payload) {
        const { data } = await api.patch(`/products/${id}`, payload);
        return data;
    },

    async updateProductStatus(id, status) {
        const { data } = await api.patch(`/products/${id}/status`, { status });
        return data;
    },

    async archiveProduct(id) {
        const { data } = await api.delete(`/products/${id}`);
        return data;
    },
};
