import { Router } from "express";
import { uploadResume, getMyResume, deleteResume, analyzeText } from "../controllers/resumeController.js";
import { protect } from "../middleware/authMiddleware.js";
const router=Router();
router.get("/", protect, getMyResume);
router.post("/", protect, uploadResume);
router.delete("/", protect, deleteResume);
router.post("/analyze", protect, analyzeText);
export default router;
