import { Router } from "express";
import { protect, authorize } from "../auth/auth.middleware.js";
import {
    requireApprovedSeller,
    requirePlanFeature,
} from "./seller.middleware.js";

import {
    dashboard,
    listOrders,
    updateOrderItem,
    adjustInventory,
    inventoryHistory,
    updatePlan,
} from "./seller-portal.controller.js";
import { sellerAnalytics } from "../analytics/seller-analytics.controller.js";

const router = Router();

router.use(protect, authorize("seller"), requireApprovedSeller);

router.get("/dashboard", dashboard);
router.get("/analytics", requirePlanFeature("analytics"), sellerAnalytics);
router.post("/plan", updatePlan);

router.get("/orders", listOrders);

router.patch(
    "/orders/:orderId/items/:itemId/status",
    updateOrderItem
);

router.get("/inventory/history", inventoryHistory);

router.post(
    "/inventory/:productId/:variantId/adjust",
    adjustInventory
);

export default router;
