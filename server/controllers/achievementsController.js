import { db } from "../config/db.js";

export const getAchievements = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM achievements WHERE user_id=$1 ORDER BY earned_at DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
