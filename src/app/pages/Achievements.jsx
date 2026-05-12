import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { apiFetch } from "../api";

const ALL_ACHIEVEMENTS = [
  { key: "logs_first",       emoji: "📝", title: "First Log!",            description: "Logged your first health entry." },
  { key: "logs_7",           emoji: "📅", title: "Week Warrior",          description: "Logged health data for 7 days." },
  { key: "logs_30",          emoji: "🥇", title: "30-Day Champion",       description: "Logged health data for 30 days." },
  { key: "steps_10k_first",  emoji: "🚶", title: "First 10K!",            description: "Walked 10,000 steps in a single day." },
  { key: "steps_streak_3",   emoji: "🔥", title: "3-Day Step Streak",     description: "Hit 10,000 steps for 3 days in a row." },
  { key: "steps_streak_7",   emoji: "🏃", title: "7-Day Step Warrior",    description: "Hit 10,000 steps for 7 days in a row." },
  { key: "sleep_perfect_first", emoji: "😴", title: "Perfect Sleep",      description: "Slept 7+ hours for the first time." },
  { key: "sleep_streak_3",   emoji: "🌙", title: "3-Night Sleep Streak",  description: "Slept 7+ hours for 3 nights in a row." },
  { key: "sleep_streak_7",   emoji: "⭐", title: "Sleep Champion",        description: "Slept 7+ hours for 7 nights in a row." },
  { key: "water_first",      emoji: "💧", title: "Hydration Start",       description: "Logged 2.5L+ water for the first time." },
  { key: "water_streak_3",   emoji: "🌊", title: "3-Day Hydration Streak",description: "Logged 2.5L+ water for 3 days in a row." },
  { key: "water_streak_7",   emoji: "🏆", title: "Hydration Hero",        description: "Logged 2.5L+ water for 7 days in a row." },
  { key: "mood_happy_3",     emoji: "😊", title: "Happy Streak",          description: "Logged happy mood 3 days in a row." },
  { key: "score_100",        emoji: "💯", title: "Perfect Score!",        description: "Achieved a perfect health score of 100/100." },
];

export default function Achievements() {
  const [earned, setEarned] = useState([]);

  useEffect(() => {
    apiFetch("/api/achievements/").then((res) => res?.json()).then((data) => {
      if (Array.isArray(data)) setEarned(data);
    });
  }, []);

  const earnedKeys = new Set(earned.map((e) => e.key));
  const earnedCount = earnedKeys.size;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" /> Achievements
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{earnedCount} / {ALL_ACHIEVEMENTS.length} badges earned</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-amber-500">{earnedCount}</div>
          <div className="text-xs text-gray-400">badges</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>Overall Progress</span>
          <span>{Math.round((earnedCount / ALL_ACHIEVEMENTS.length) * 100)}%</span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-700"
            style={{ width: `${(earnedCount / ALL_ACHIEVEMENTS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Earned */}
      {earnedCount > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">🏅 Earned</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {ALL_ACHIEVEMENTS.filter((a) => earnedKeys.has(a.key)).map((a) => {
              const earnedData = earned.find((e) => e.key === a.key);
              return (
                <div key={a.key} className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 text-center">
                  <div className="text-4xl mb-2">{a.emoji}</div>
                  <div className="text-sm font-semibold text-gray-800">{a.title}</div>
                  <div className="text-xs text-gray-500 mt-1 leading-relaxed">{a.description}</div>
                  {earnedData?.earned_at && (
                    <div className="text-[10px] text-amber-500 mt-2 font-medium">
                      {new Date(earnedData.earned_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Locked */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">🔒 Locked</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ALL_ACHIEVEMENTS.filter((a) => !earnedKeys.has(a.key)).map((a) => (
            <div key={a.key} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-center opacity-50">
              <div className="text-4xl mb-2 grayscale">{a.emoji}</div>
              <div className="text-sm font-semibold text-gray-500">{a.title}</div>
              <div className="text-xs text-gray-400 mt-1 leading-relaxed">{a.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
