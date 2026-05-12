import { db } from "../config/db.js";
import { generateInsights } from "../utils/aiEngine.js";
import { checkAndAwardAchievements } from "../utils/achievementsEngine.js";
import { calculateHealthScore } from "../utils/healthScore.js";

export const addHealthLog = async (req, res) => {
  const { sleep, water, steps, mood, date } = req.body;
  try {
    await db.query(
      "INSERT INTO health_logs (user_id, sleep, water, steps, mood, date) VALUES ($1,$2,$3,$4,$5,$6)",
      [req.user.id, sleep, water, steps, mood, date]
    );

    // fetch recent history for trend analysis
    const history = await db.query(
      "SELECT * FROM health_logs WHERE user_id=$1 ORDER BY date DESC LIMIT 4",
      [req.user.id]
    );

    const insights = generateInsights({ sleep, water, steps, mood }, history.rows);

    for (const insight of insights) {
      await db.query(
        "INSERT INTO notifications (user_id, title, message, type, category, priority) VALUES ($1,$2,$3,$4,$5,$6)",
        [req.user.id, insight.title, insight.message, insight.type, insight.category, insight.priority]
      );
    }

    res.json({ message: "Health log added ✅" });

    // check achievements after responding (non-blocking)
    checkAndAwardAchievements(req.user.id).catch(() => {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getHealthHistory = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM health_logs WHERE user_id=$1 ORDER BY date DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getHealthLogs = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM health_logs WHERE user_id=$1",
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateHealthLog = async (req, res) => {
  const { id } = req.params;
  const { sleep, water, steps, mood } = req.body;
  try {
    const result = await db.query(
      "UPDATE health_logs SET sleep=$1, water=$2, steps=$3, mood=$4 WHERE id=$5 AND user_id=$6",
      [sleep, water, steps, mood, id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Record not found or not authorized" });
    }
    res.json({ message: "Updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getForecast = async (req, res) => {
  try {
    const { rows: logs } = await db.query(
      "SELECT * FROM health_logs WHERE user_id=$1 ORDER BY date DESC LIMIT 5",
      [req.user.id]
    );
    if (!logs.length) return res.json({ predicted: 0, improved: 0, avg: null });

    const n = logs.length;
    const avg = {
      sleep: logs.reduce((s, l) => s + Number(l.sleep), 0) / n,
      water: logs.reduce((s, l) => s + Number(l.water), 0) / n,
      steps: Math.round(logs.reduce((s, l) => s + Number(l.steps), 0) / n),
      mood: "neutral",
    };

    const predicted = calculateHealthScore(avg);
    const improved = calculateHealthScore({
      sleep: Math.min(avg.sleep + 1, 10),
      water: Math.min(avg.water + 1, 5),
      steps: avg.steps + 2000,
      mood: "happy",
    });

    res.json({ predicted, improved, avg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteHealthLog = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      "DELETE FROM health_logs WHERE id=$1 AND user_id=$2",
      [id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Record not found or not authorized" });
    }
    res.json({ message: "Deleted successfully 🗑️" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
