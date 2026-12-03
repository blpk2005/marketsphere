import { Router } from "express";
import { protect, authorize } from "../auth/auth.middleware.js";
import { requireApprovedSeller } from "../sellers/seller.middleware.js";
import {
    MAX_PRODUCT_UPLOAD_FILES,
    uploadCategoryImage,
    uploadMiddleware,
    uploadProductImages,
    uploadSellerLogo,
} from "./upload.controller.js";

const router = Router();

router.post(
    "/seller-logo",
    protect,
    uploadMiddleware.single("image"),
    uploadSellerLogo
);

router.post(
    "/categories",
    protect,
    authorize("admin"),
    uploadMiddleware.single("image"),
    uploadCategoryImage
);

router.post(
    "/products",
    protect,
    authorize("seller"),
    requireApprovedSeller,
    uploadMiddleware.array("images", MAX_PRODUCT_UPLOAD_FILES),
    uploadProductImages
);

export default router;
