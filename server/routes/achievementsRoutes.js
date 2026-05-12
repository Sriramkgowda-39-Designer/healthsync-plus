import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getAchievements } from "../controllers/achievementsController.js";

const router = express.Router();

router.get("/", verifyToken, getAchievements);

export default router;
