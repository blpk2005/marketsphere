import { v2 as cloudinary } from "cloudinary";
import { createError } from "../../utils/appError.js";

const getCloudinaryConfig = () => ({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
});

const sanitizeAltFromFilename = (originalname = "") =>
    originalname
        .replace(/\.[^/.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim()
        .slice(0, 120);

export const uploadService = {
    isConfigured() {
        const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
        return Boolean(cloudName && apiKey && apiSecret);
    },

    ensureConfigured() {
        if (!uploadService.isConfigured()) {
            throw createError(
                "Cloudinary image storage is not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
                503
            );
        }
        const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
        cloudinary.config({
            cloud_name: cloudName,
            api_key: apiKey,
            api_secret: apiSecret,
        });
    },

    async uploadImageBuffer(buffer, { folder = "marketsphere" } = {}) {
        uploadService.ensureConfigured();

        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: "image",
                },
                (error, result) => {
                    if (error || !result?.secure_url) {
                        return reject(
                            createError(
                                error?.message ||
                                    "Failed to upload image to Cloudinary",
                                502
                            )
                        );
                    }
                    return resolve({
                        url: result.secure_url,
                        publicId: result.public_id,
                        width: result.width,
                        height: result.height,
                    });
                }
            );

            stream.end(buffer);
        });
    },

    async uploadSellerLogo(file) {
        return uploadService.uploadImageBuffer(file.buffer, {
            folder: "marketsphere/sellers/logos",
        });
    },

    async uploadCategoryImage(file) {
        return uploadService.uploadImageBuffer(file.buffer, {
            folder: "marketsphere/categories",
        });
    },

    async uploadProductImages(files) {
        return Promise.all(
            files.map(async (file) => {
                const uploaded = await uploadService.uploadImageBuffer(
                    file.buffer,
                    {
                        folder: "marketsphere/products",
                    }
                );
                return {
                    ...uploaded,
                    alt: sanitizeAltFromFilename(file.originalname),
                };
            })
        );
    },
};
