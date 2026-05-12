import { db } from "../config/db.js";

export const getGoals = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM goals WHERE user_id=$1", [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addGoal = async (req, res) => {
  const { title, icon, color, target, current, unit, deadline } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO goals (user_id, title, icon, color, target, current, unit, deadline) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
      [req.user.id, title, icon, color, target, current || 0, unit, deadline]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateGoal = async (req, res) => {
  const { id } = req.params;
  const { current } = req.body;
  try {
    const result = await db.query(
      "UPDATE goals SET current=$1 WHERE id=$2 AND user_id=$3 RETURNING *",
      [current, id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteGoal = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM goals WHERE id=$1 AND user_id=$2", [id, req.user.id]);
    res.json({ message: "Goal deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
