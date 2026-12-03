import { api } from "../lib/api.js";

export const authService = {
    async register(payload) {
        const { data } = await api.post("/auth/register", payload);
        return data;
    },

    async login(payload) {
        const { data } = await api.post("/auth/login", payload);
        return data;
    },

    async logout() {
        const { data } = await api.post("/auth/logout");
        return data;
    },

    async getCurrentUser() {
        const { data } = await api.get("/auth/me");
        return data.user;
    },

    async forgotPassword(email) {
        const { data } = await api.post("/auth/forgot-password", { email });
        return data;
    },

    async resetPassword({ token, password }) {
        const { data } = await api.post("/auth/reset-password", {
            token,
            password,
        });
        return data;
    },
};
