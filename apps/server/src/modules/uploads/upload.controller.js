import multer from "multer";
import { createError } from "../../utils/appError.js";
import { uploadService } from "./upload.service.js";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
]);

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_UPLOAD_FILES = 10;

export const uploadMiddleware = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_IMAGE_FILE_SIZE_BYTES,
        files: MAX_PRODUCT_UPLOAD_FILES,
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            return cb(
                createError(
                    "Only JPG, PNG, WEBP, AVIF, and GIF image files are allowed",
                    400
                )
            );
        }
        return cb(null, true);
    },
});

export const uploadSellerLogo = async (req, res, next) => {
    try {
        if (!req.file) {
            throw createError("Please attach a store logo image file", 400);
        }

        const image = await uploadService.uploadSellerLogo(req.file);

        return res.status(201).json({
            success: true,
            message: "Store logo uploaded successfully",
            image,
        });
    } catch (error) {
        return next(error);
    }
};

export const uploadCategoryImage = async (req, res, next) => {
    try {
        if (!req.file) {
            throw createError("Please attach a category image file", 400);
        }

        const image = await uploadService.uploadCategoryImage(req.file);

        return res.status(201).json({
            success: true,
            message: "Category image uploaded successfully",
            image,
        });
    } catch (error) {
        return next(error);
    }
};

export const uploadProductImages = async (req, res, next) => {
    try {
        const files = req.files || [];
        if (!files.length) {
            throw createError("Please attach at least one product image file", 400);
        }

        const images = await uploadService.uploadProductImages(files);

        return res.status(201).json({
            success: true,
            message: "Product images uploaded successfully",
            images,
        });
    } catch (error) {
        return next(error);
    }
};
