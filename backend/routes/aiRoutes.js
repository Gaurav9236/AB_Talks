import { Router } from "express";
import { chat } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
const router=Router();
router.post("/chat", protect, chat);
export default router;
