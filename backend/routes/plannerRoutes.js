import { Router } from "express";
import { listPlanners, getPlanner, createPlanner, toggleDay, deletePlanner } from "../controllers/plannerController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
const router = Router();

// FREE MODE: planner is personal but allow mock; protect will provide mock user
router.get("/", protect, listPlanners);
router.get("/:id", protect, getPlanner);
router.post("/", protect, createPlanner);
router.post("/:id/day/:day/toggle", protect, toggleDay);
router.delete("/:id", protect, deletePlanner);
export default router;
