
import express from "express";
import { protect, authorize } from "../auth/auth.middleware.js";

import {
    get,
    add,
    remove,
} from "./wishlist.controller.js";

const router = express.Router();

router.use(protect, authorize("buyer"));

router.get("/", get);
router.post("/:productId", add);
router.delete("/:productId", remove);

export default router;
