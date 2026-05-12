import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getNotifications, markAsRead, markAllRead, deleteNotification } from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", verifyToken, getNotifications);
router.put("/read-all", verifyToken, markAllRead);
router.put("/:id/read", verifyToken, markAsRead);
router.delete("/:id", verifyToken, deleteNotification);

export default router;
