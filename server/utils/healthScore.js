export const calculateHealthScore = ({ sleep, water, steps, mood }) => {
  let score = 0;
  if (sleep >= 7) score += 25; else if (sleep >= 5) score += 15; else score += 5;
  if (water >= 2.5) score += 25; else if (water >= 1.5) score += 15; else score += 5;
  if (steps >= 10000) score += 25; else if (steps >= 5000) score += 15; else score += 5;
  const m = mood?.toLowerCase();
  if (m === "happy") score += 25; else if (m === "good") score += 20; else if (m === "neutral") score += 15; else score += 5;
  return score;
};
