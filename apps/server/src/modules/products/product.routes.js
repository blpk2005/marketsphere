
import express from "express";

import * as controller from "./product.controller.js";
import { protect, authorize } from "../auth/auth.middleware.js";

const router = express.Router();

// Public catalogue
router.get("/", controller.list);
router.get("/slug/:slug", controller.getBySlug);

// Seller routes
router.get(
    "/my-products",
    protect,
    authorize("seller"),
    controller.mine
);

router.post(
    "/",
    protect,
    authorize("seller"),
    controller.create
);

router.patch(
    "/:id/status",
    protect,
    authorize("seller"),
    controller.changeStatus
);

router.patch(
    "/:id",
    protect,
    authorize("seller"),
    controller.update
);

router.delete(
    "/:id",
    protect,
    authorize("seller"),
    controller.remove
);

// Public product details
router.get("/:id", controller.getById);

export default router;
