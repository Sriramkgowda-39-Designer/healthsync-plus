import express from "express";
import { register, login, deleteUser } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.delete("/delete", verifyToken, deleteUser);

export default router;