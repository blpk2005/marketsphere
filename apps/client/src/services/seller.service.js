import { api } from "../lib/api.js";

export const sellerService = {
    async listPlans() {
        const { data } = await api.get("/sellers/plans");
        return data.plans || [];
    },

    async apply(payload) {
        const { data } = await api.post("/sellers/apply", payload);
        return data;
    },

    async getMyProfile() {
        const { data } = await api.get("/sellers/me");
        return data.seller;
    },

    async updateMyProfile(payload) {
        const { data } = await api.patch("/sellers/me", payload);
        return data.seller;
    },
};
