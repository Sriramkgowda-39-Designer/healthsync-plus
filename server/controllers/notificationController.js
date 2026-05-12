import { db } from "../config/db.js";

export const getNotifications = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    await db.query("UPDATE notifications SET is_read=true WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const markAllRead = async (req, res) => {
  try {
    await db.query("UPDATE notifications SET is_read=true WHERE user_id=$1", [req.user.id]);
    res.json({ message: "All marked as read" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    await db.query("DELETE FROM notifications WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
