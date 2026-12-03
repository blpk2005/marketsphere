import { api } from "../lib/api.js";

export const wishlistService = {
    async getWishlist() {
        const { data } = await api.get("/wishlist");
        return data.wishlist;
    },

    async addProduct(productId) {
        const { data } = await api.post(`/wishlist/${productId}`);
        return data.wishlist;
    },

    async removeProduct(productId) {
        const { data } = await api.delete(`/wishlist/${productId}`);
        return data.wishlist;
    },
};
