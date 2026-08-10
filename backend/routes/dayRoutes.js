import { Router } from "express";
import { getDay, submitDay } from "../controllers/dayController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
const router=Router();
// public browsing for viewing day task
router.get("/:day", optionalProtect, getDay);
router.post("/:day", protect, submitDay);
export default router;
