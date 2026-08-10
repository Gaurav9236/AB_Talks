import { Router } from "express";
import { listDSA, getDSA, toggleDSA, runCode, submitCode } from "../controllers/dsaController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
const router=Router();
// public browsing for list & get
router.get("/", optionalProtect, listDSA);
router.get("/:day", optionalProtect, getDSA);
// protected actions: save/run/submit require login
router.post("/:day", protect, toggleDSA);
router.post("/:day/run", protect, runCode);
router.post("/:day/submit", protect, submitCode);
export default router;
