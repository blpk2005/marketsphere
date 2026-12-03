
import { Router } from "express";
import { protect, authorize } from "../auth/auth.middleware.js";

import {
    listSellerApplications,
    reviewSellerApplication,
    listPendingProducts,
    reviewProduct,
} from "./admin.controller.js";

import { marketplaceAnalytics } from "../analytics/admin-analytics.controller.js";

const router = Router();

// Protect all admin routes
router.use(protect, authorize("admin"));

// Seller applications
router.get("/seller-applications", listSellerApplications);
router.patch("/seller-applications/:id", reviewSellerApplication);

// Product moderation
router.get("/pending-products", listPendingProducts);
router.patch("/products/:id/review", reviewProduct);

// Marketplace analytics
router.get("/analytics", marketplaceAnalytics);

export default router;
