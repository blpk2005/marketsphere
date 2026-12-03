import { api } from "../lib/api.js";

const buildUploadConfig = (onProgress) => ({
    timeout: 60000,
    onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
    },
});

export const uploadService = {
    async uploadSellerLogo(file, { onProgress } = {}) {
        const formData = new FormData();
        formData.append("image", file);
        const { data } = await api.post(
            "/uploads/seller-logo",
            formData,
            buildUploadConfig(onProgress)
        );
        return data.image;
    },

    async uploadCategoryImage(file, { onProgress } = {}) {
        const formData = new FormData();
        formData.append("image", file);
        const { data } = await api.post(
            "/uploads/categories",
            formData,
            buildUploadConfig(onProgress)
        );
        return data.image;
    },

    async uploadProductImages(files, { onProgress } = {}) {
        const formData = new FormData();
        for (const file of files) {
            formData.append("images", file);
        }
        const { data } = await api.post(
            "/uploads/products",
            formData,
            buildUploadConfig(onProgress)
        );
        return data.images || [];
    },
};
