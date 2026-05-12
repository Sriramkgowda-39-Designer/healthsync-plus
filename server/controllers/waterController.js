import { db } from "../config/db.js";

const today = () => new Date().toLocaleDateString("en-CA");

export const getWaterLogs = async (req, res) => {
  try {
    const logs = await db.query(
      "SELECT * FROM water_logs WHERE user_id=$1 AND date=$2 ORDER BY id DESC",
      [req.user.id, today()]
    );
    const goalRes = await db.query("SELECT goal FROM water_goal WHERE user_id=$1", [req.user.id]);
    res.json({ logs: logs.rows, goal: goalRes.rows[0]?.goal || 3000 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addWaterLog = async (req, res) => {
  const { amount, time } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO water_logs (user_id, amount, date, time) VALUES ($1,$2,$3,$4) RETURNING *",
      [req.user.id, amount, today(), time]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteWaterLog = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM water_logs WHERE id=$1 AND user_id=$2", [id, req.user.id]);
    res.json({ message: "Removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const resetWaterLogs = async (req, res) => {
  try {
    await db.query("DELETE FROM water_logs WHERE user_id=$1 AND date=$2", [req.user.id, today()]);
    res.json({ message: "Reset" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const saveWaterGoal = async (req, res) => {
  const { goal } = req.body;
  try {
    await db.query(
      "INSERT INTO water_goal (user_id, goal) VALUES ($1,$2) ON CONFLICT (user_id) DO UPDATE SET goal=$2",
      [req.user.id, goal]
    );
    res.json({ message: "Goal saved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
