import { Router } from "express";
import { protect, authorize } from "../auth/auth.middleware.js";

import {
    listSellerApplications,
    listSellers,
    listUsers,
    reviewSellerApplication,
    updateSellerStatus,
    updateUserStatus,
    listPendingProducts,
    reviewProduct,
    listOrders,
} from "./admin.controller.js";

import { marketplaceAnalytics } from "../analytics/admin-analytics.controller.js";

const router = Router();

// Protect all admin routes
router.use(protect, authorize("admin"));

// Seller applications & moderation
router.get("/seller-applications", listSellerApplications);
router.patch("/seller-applications/:id", reviewSellerApplication);
router.get("/sellers", listSellers);
router.patch("/sellers/:id/status", updateSellerStatus);

// User moderation
router.get("/users", listUsers);
router.patch("/users/:id/status", updateUserStatus);

// Product moderation
router.get("/pending-products", listPendingProducts);
router.patch("/products/:id/review", reviewProduct);

// Orders & marketplace analytics
router.get("/orders", listOrders);
router.get("/analytics", marketplaceAnalytics);

export default router;
