export const generateInsights = (latest, history = []) => {
  const insights = [];
  const { sleep, water, steps, mood } = latest;

  // trend helpers (last 3 logs excluding current)
  const last3 = history.slice(1, 4);
  const avg = (key) => last3.length
    ? last3.reduce((s, d) => s + Number(d[key]), 0) / last3.length
    : null;

  const avgSleep = avg("sleep");
  const avgWater = avg("water");
  const avgSteps = avg("steps");

  // ── SLEEP ──────────────────────────────────────────
  if (sleep < 5) {
    insights.push({ title: "Critical Sleep Alert 😴", message: `You only slept ${sleep}h. Severe sleep deprivation affects memory, immunity and mood.`, type: "warning", category: "sleep", priority: "high" });
  } else if (sleep < 6) {
    const trend = avgSleep !== null && avgSleep < 6 ? " You've had low sleep for multiple days in a row." : "";
    insights.push({ title: "Low Sleep Detected", message: `You slept ${sleep}h last night. Aim for 7–8h for optimal recovery.${trend}`, type: "warning", category: "sleep", priority: avgSleep !== null && avgSleep < 6 ? "high" : "medium" });
  } else if (sleep >= 7) {
    insights.push({ title: "Great Sleep! 💪", message: `You slept ${sleep}h. Your body is recovering well. Keep the routine!`, type: "success", category: "sleep", priority: "low" });
  }

  // ── WATER ──────────────────────────────────────────
  if (water < 1.5) {
    insights.push({ title: "Severe Dehydration Risk 💧", message: `Only ${water}L logged. Low hydration causes fatigue and poor concentration. Drink water now!`, type: "warning", category: "hydration", priority: "high" });
  } else if (water < 2) {
    const trend = avgWater !== null && avgWater < 2 ? " Your hydration has been low for several days." : "";
    insights.push({ title: "Hydration Reminder", message: `You logged ${water}L. Try reaching 2.5L daily for better energy.${trend}`, type: "info", category: "hydration", priority: avgWater !== null && avgWater < 2 ? "high" : "medium" });
  } else if (water >= 2.5) {
    insights.push({ title: "Well Hydrated! 🌊", message: `${water}L logged today. Great hydration supports focus and metabolism.`, type: "success", category: "hydration", priority: "low" });
  }

  // ── STEPS ──────────────────────────────────────────
  if (steps < 3000) {
    insights.push({ title: "Very Low Activity 🚨", message: `Only ${Number(steps).toLocaleString()} steps today. Try a 10-minute walk to get moving.`, type: "warning", category: "activity", priority: "high" });
  } else if (steps < 7000) {
    const trend = avgSteps !== null && avgSteps < 7000 ? " Your activity has been low this week." : "";
    insights.push({ title: "Activity Goal Reminder 🚶", message: `${Number(steps).toLocaleString()} steps logged. You're ${(10000 - steps).toLocaleString()} away from your goal.${trend}`, type: "info", category: "activity", priority: avgSteps !== null && avgSteps < 7000 ? "medium" : "low" });
  } else if (steps >= 10000) {
    insights.push({ title: "Step Goal Crushed! 🏆", message: `${Number(steps).toLocaleString()} steps today. Excellent activity level — your cardiovascular health thanks you!`, type: "success", category: "activity", priority: "low" });
  }

  // ── MOOD ──────────────────────────────────────────
  if (mood === "bad" || mood === "sad") {
    insights.push({ title: "Low Mood Detected ❤️", message: "Your mood seems low today. Light exercise, hydration and good sleep can help lift your spirits.", type: "info", category: "mental", priority: "high" });
  } else if (mood === "happy" || mood === "good") {
    insights.push({ title: "Positive Mood! 😊", message: "You're feeling great today. Keep up the healthy habits that are contributing to your wellbeing.", type: "success", category: "mental", priority: "low" });
  }

  // ── TREND INSIGHTS (cross-metric) ─────────────────
  if (avgSleep !== null && avgSleep < 6 && avgWater !== null && avgWater < 2) {
    insights.push({ title: "Combined Health Risk ⚠️", message: `Your sleep (avg ${avgSleep.toFixed(1)}h) and hydration (avg ${avgWater.toFixed(1)}L) have both been low recently. This combination significantly impacts energy and focus.`, type: "warning", category: "general", priority: "high" });
  }

  if (avgSteps !== null && steps > avgSteps * 1.3) {
    insights.push({ title: "Activity Improvement! 📈", message: `Your steps today (${Number(steps).toLocaleString()}) are 30%+ higher than your recent average. Great progress!`, type: "success", category: "activity", priority: "low" });
  }

  return insights;
};
