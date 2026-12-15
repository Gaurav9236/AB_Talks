import { Router } from "express";
import { chat } from "../controllers/aiController.js";
import { optionalProtect } from "../middleware/authMiddleware.js";
const router=Router();
router.post("/chat", optionalProtect, chat);
export default router;
