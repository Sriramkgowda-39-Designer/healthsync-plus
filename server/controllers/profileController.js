import { db } from "../config/db.js";

export const getProfile = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM profiles WHERE user_id=$1", [req.user.id]);
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const saveProfile = async (req, res) => {
  const { phone, date_of_birth, height, weight, target_weight, target_steps, target_water, target_sleep, avatar } = req.body;
  try {
    await db.query(`
      INSERT INTO profiles (user_id, phone, date_of_birth, height, weight, target_weight, target_steps, target_water, target_sleep, avatar)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      ON CONFLICT (user_id) DO UPDATE SET
        phone=$2, date_of_birth=$3, height=$4, weight=$5,
        target_weight=$6, target_steps=$7, target_water=$8, target_sleep=$9, avatar=$10
    `, [req.user.id, phone, date_of_birth, height, weight, target_weight, target_steps, target_water, target_sleep, avatar || null]);

    res.json({ message: "Profile saved ✅" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
