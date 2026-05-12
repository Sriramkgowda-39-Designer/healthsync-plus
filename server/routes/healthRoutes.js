import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { addHealthLog, getHealthLogs, getHealthHistory, updateHealthLog, deleteHealthLog, getForecast } from "../controllers/healthController.js";

const router = express.Router();

router.post("/", verifyToken, addHealthLog);
router.get("/", verifyToken, getHealthLogs);
router.get("/history", verifyToken, getHealthHistory);
router.get("/forecast", verifyToken, getForecast);
router.put("/:id", verifyToken, updateHealthLog);
router.delete("/:id", verifyToken, deleteHealthLog);

export default router;