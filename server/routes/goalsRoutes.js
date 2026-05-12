import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getGoals, addGoal, updateGoal, deleteGoal } from "../controllers/goalsController.js";

const router = express.Router();

router.get("/", verifyToken, getGoals);
router.post("/", verifyToken, addGoal);
router.put("/:id", verifyToken, updateGoal);
router.delete("/:id", verifyToken, deleteGoal);

export default router;
