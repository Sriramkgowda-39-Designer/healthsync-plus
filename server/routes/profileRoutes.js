import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getProfile, saveProfile } from "../controllers/profileController.js";

const router = express.Router();

router.get("/", verifyToken, getProfile);
router.post("/", verifyToken, saveProfile);

export default router;
