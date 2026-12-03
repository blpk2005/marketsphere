
import express from "express";
import { protect, authorize } from "../auth/auth.middleware.js";

import {
    get,
    add,
    update,
    remove,
    clear,
} from "./cart.controller.js";

const router = express.Router();

router.use(protect, authorize("buyer"));

router.get("/", get);
router.post("/items", add);
router.patch("/items/:itemId", update);
router.delete("/items/:itemId", remove);
router.delete("/", clear);

export default router;
