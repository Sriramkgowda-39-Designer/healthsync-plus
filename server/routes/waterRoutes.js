import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getWaterLogs, addWaterLog, deleteWaterLog, resetWaterLogs, saveWaterGoal } from "../controllers/waterController.js";

const router = express.Router();

router.get("/", verifyToken, getWaterLogs);
router.post("/", verifyToken, addWaterLog);
router.delete("/reset", verifyToken, resetWaterLogs);
router.delete("/:id", verifyToken, deleteWaterLog);
router.post("/goal", verifyToken, saveWaterGoal);

export default router;
