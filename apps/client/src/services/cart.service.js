import { api } from "../lib/api.js";

export const cartService = {
    async getCart() {
        const { data } = await api.get("/cart");
        return data.cart;
    },

    async addItem({ productId, variantId, quantity }) {
        const { data } = await api.post("/cart/items", {
            productId,
            variantId,
            quantity,
        });
        return data.cart;
    },

    async updateItem(itemId, quantity) {
        const { data } = await api.patch(`/cart/items/${itemId}`, { quantity });
        return data.cart;
    },

    async removeItem(itemId) {
        const { data } = await api.delete(`/cart/items/${itemId}`);
        return data.cart;
    },

    async clearCart() {
        const { data } = await api.delete("/cart");
        return data;
    },
};
