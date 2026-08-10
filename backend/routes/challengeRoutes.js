import { Router } from "express";
import { listChallenge, getChallengeDay } from "../controllers/challengeController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
const router = Router();
// public browsing — no login needed to view questions
router.get("/", optionalProtect, listChallenge);
router.get("/:day", optionalProtect, getChallengeDay);
export default router;
