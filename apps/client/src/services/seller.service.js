import { api } from "../lib/api.js";

export const sellerService = {
    async apply(payload) {
        const { data } = await api.post("/sellers/apply", payload);
        return data;
    },

    async getMyProfile() {
        const { data } = await api.get("/sellers/me");
        return data.seller;
    },
};
