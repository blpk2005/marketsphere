
import { Router } from "express";
import { protect, authorize } from "../auth/auth.middleware.js";
import { requireApprovedSeller } from "./seller.middleware.js";
import { sellerAnalytics } from "../analytics/seller-analytics.controller.js";

import {
    dashboard,
    listOrders,
    updateOrderItem,
    adjustInventory,
} from "./seller-portal.controller.js";

const router = Router();

router.use(protect, authorize("seller"), requireApprovedSeller);

router.get("/dashboard", dashboard);

router.get("/orders", listOrders);

router.patch(
    "/orders/:orderId/items/:itemId/status",
    updateOrderItem
);

router.post(
    "/inventory/:productId/:variantId/adjust",
    adjustInventory
);
router.get("/analytics", sellerAnalytics);

export default router;
