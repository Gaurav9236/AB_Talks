import { Router } from "express";
import { listChallenge, getChallengeDay, submitChallenge } from "../controllers/challengeController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
const router = Router();
// public browsing — no login needed to view questions
router.get("/", optionalProtect, listChallenge);
router.get("/:day", optionalProtect, getChallengeDay);
// submit a challenge day
router.post("/:day", protect, submitChallenge);
export default router;
