import { db } from "../config/db.js";

const ACHIEVEMENTS = [
  // Steps milestones
  { key: "steps_10k_first", emoji: "🚶", title: "First 10K!", description: "Walked 10,000 steps in a single day for the first time." },
  { key: "steps_streak_3", emoji: "🔥", title: "3-Day Step Streak", description: "Hit 10,000 steps for 3 days in a row." },
  { key: "steps_streak_7", emoji: "🏃", title: "7-Day Step Warrior", description: "Hit 10,000 steps for 7 days in a row." },

  // Sleep milestones
  { key: "sleep_perfect_first", emoji: "😴", title: "Perfect Sleep", description: "Slept 7+ hours for the first time." },
  { key: "sleep_streak_3", emoji: "🌙", title: "3-Night Sleep Streak", description: "Slept 7+ hours for 3 nights in a row." },
  { key: "sleep_streak_7", emoji: "⭐", title: "Sleep Champion", description: "Slept 7+ hours for 7 nights in a row." },

  // Hydration milestones
  { key: "water_first", emoji: "💧", title: "Hydration Start", description: "Logged 2.5L+ water for the first time." },
  { key: "water_streak_3", emoji: "🌊", title: "3-Day Hydration Streak", description: "Logged 2.5L+ water for 3 days in a row." },
  { key: "water_streak_7", emoji: "🏆", title: "Hydration Hero", description: "Logged 2.5L+ water for 7 days in a row." },

  // Mood milestones
  { key: "mood_happy_3", emoji: "😊", title: "Happy Streak", description: "Logged happy mood 3 days in a row." },

  // Logging milestones
  { key: "logs_first", emoji: "📝", title: "First Log!", description: "Logged your first health entry." },
  { key: "logs_7", emoji: "📅", title: "Week Warrior", description: "Logged health data for 7 days." },
  { key: "logs_30", emoji: "🥇", title: "30-Day Champion", description: "Logged health data for 30 days." },

  // Health score
  { key: "score_100", emoji: "💯", title: "Perfect Score!", description: "Achieved a perfect health score of 100/100." },
];

const calcScore = (log) => {
  let s = 0;
  if (log.sleep >= 7) s += 25; else if (log.sleep >= 5) s += 15; else s += 5;
  if (log.water >= 2.5) s += 25; else if (log.water >= 1.5) s += 15; else s += 5;
  if (log.steps >= 10000) s += 25; else if (log.steps >= 5000) s += 15; else s += 5;
  const m = log.mood?.toLowerCase();
  if (m === "happy") s += 25; else if (m === "good") s += 20; else if (m === "neutral") s += 15; else s += 5;
  return s;
};

const streak = (logs, check) => {
  let count = 0;
  for (const log of logs) {
    if (check(log)) count++; else break;
  }
  return count;
};

export const checkAndAwardAchievements = async (userId) => {
  const { rows: logs } = await db.query(
    "SELECT * FROM health_logs WHERE user_id=$1 ORDER BY date DESC",
    [userId]
  );
  if (!logs.length) return;

  const { rows: earned } = await db.query(
    "SELECT key FROM achievements WHERE user_id=$1", [userId]
  );
  const earnedKeys = new Set(earned.map((e) => e.key));

  const award = async (key) => {
    if (earnedKeys.has(key)) return;
    const a = ACHIEVEMENTS.find((x) => x.key === key);
    if (!a) return;
    await db.query(
      "INSERT INTO achievements (user_id, key, title, description, emoji) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [userId, a.key, a.title, a.description, a.emoji]
    );
  };

  const latest = logs[0];
  const totalLogs = logs.length;
  const sleepStreak = streak(logs, (l) => l.sleep >= 7);
  const waterStreak = streak(logs, (l) => l.water >= 2.5);
  const stepsStreak = streak(logs, (l) => l.steps >= 10000);
  const moodStreak  = streak(logs, (l) => l.mood?.toLowerCase() === "happy");
  const score = calcScore(latest);

  // logging
  if (totalLogs >= 1)  await award("logs_first");
  if (totalLogs >= 7)  await award("logs_7");
  if (totalLogs >= 30) await award("logs_30");

  // steps
  if (stepsStreak >= 1) await award("steps_10k_first");
  if (stepsStreak >= 3) await award("steps_streak_3");
  if (stepsStreak >= 7) await award("steps_streak_7");

  // sleep
  if (sleepStreak >= 1) await award("sleep_perfect_first");
  if (sleepStreak >= 3) await award("sleep_streak_3");
  if (sleepStreak >= 7) await award("sleep_streak_7");

  // water
  if (waterStreak >= 1) await award("water_first");
  if (waterStreak >= 3) await award("water_streak_3");
  if (waterStreak >= 7) await award("water_streak_7");

  // mood
  if (moodStreak >= 3) await award("mood_happy_3");

  // score
  if (score === 100) await award("score_100");
};
