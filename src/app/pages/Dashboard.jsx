import { useEffect, useState } from "react";
import { Moon, Droplets, Footprints, Smile, TrendingUp, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Link } from "react-router";
import { apiFetch } from "../api";

const moodMap = { bad: 1, sad: 2, neutral: 3, good: 4, happy: 5 };
const moodEmojis = ["😢", "😕", "😐", "🙂", "😊"];

function StatCard({ icon: Icon, value, label, sub, progress, gradient, border, iconBg }) {
  return (
    <div className={`bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 border ${border} group hover:-translate-y-0.5`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 ${iconBg} rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-2xl font-bold text-gray-800">{value}</span>
      </div>
      <div className="text-gray-700 font-medium text-sm mb-0.5">{label}</div>
      <div className="text-xs text-gray-400 mb-3">{sub}</div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${gradient} rounded-full transition-all duration-700`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [logs, setLogs] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchData = async () => {
    const res = await apiFetch("/api/health/history");
    const data = await res?.json();
    if (Array.isArray(data)) setLogs(data);
  };

  useEffect(() => { fetchData(); }, []);

  const parseLocalDate = (dateStr) => {
    const d = new Date(dateStr);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  };

  const healthData = [...logs]
    .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date))
    .slice(-7)
    .map((log) => ({
      day: parseLocalDate(log.date).toLocaleDateString("en-US", { weekday: "short" }),
      sleep: log.sleep,
      water: log.water,
      steps: log.steps,
      mood: moodMap[log.mood?.toLowerCase()] ?? 3,
    }));

  const todayData = healthData[healthData.length - 1] ?? { sleep: 0, water: 0, steps: 0, mood: 3 };
  const avgSleep = logs.length ? (logs.reduce((s, d) => s + d.sleep, 0) / logs.length).toFixed(1) : 0;
  const avgWater = logs.length ? (logs.reduce((s, d) => s + d.water, 0) / logs.length).toFixed(1) : 0;
  const avgSteps = logs.length ? Math.round(logs.reduce((s, d) => s + d.steps, 0) / logs.length) : 0;

  const moodCount = {};
  logs.forEach((l) => { moodCount[l.mood] = (moodCount[l.mood] || 0) + 1; });
  const topMood = Object.keys(moodCount).reduce((a, b) => (moodCount[a] > moodCount[b] ? a : b), "neutral");

  const latest = logs[0];

  // ── Lifestyle Classification ──────────────────────────
  const getLifestyleTag = () => {
    if (logs.length < 3) return null;
    const tags = [];
    if (Number(avgSleep) >= 7.5) tags.push({ label: "Disciplined Sleeper", emoji: "😴", color: "bg-violet-100 text-violet-700" });
    if (Number(avgSleep) < 6) tags.push({ label: "Night Owl", emoji: "🦉", color: "bg-indigo-100 text-indigo-700" });
    if (Number(avgWater) >= 2.5) tags.push({ label: "Hydration Pro", emoji: "💧", color: "bg-blue-100 text-blue-700" });
    if (avgSteps >= 10000) tags.push({ label: "Step Champion", emoji: "🏃", color: "bg-emerald-100 text-emerald-700" });
    if (avgSteps < 4000) tags.push({ label: "Sedentary", emoji: "🛋️", color: "bg-orange-100 text-orange-700" });
    if (topMood === "happy" || topMood === "good") tags.push({ label: "Positive Vibes", emoji: "😊", color: "bg-pink-100 text-pink-700" });
    // weekend warrior: check if steps are higher on weekends
    const sorted = [...logs].sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date)).slice(-7);
    const weekendSteps = sorted.filter(l => [0,6].includes(parseLocalDate(l.date).getDay())).reduce((s,l) => s + l.steps, 0) / 2 || 0;
    const weekdaySteps = sorted.filter(l => ![0,6].includes(parseLocalDate(l.date).getDay())).reduce((s,l) => s + l.steps, 0) / 5 || 0;
    if (weekendSteps > weekdaySteps * 1.5) tags.push({ label: "Weekend Warrior", emoji: "⚡", color: "bg-amber-100 text-amber-700" });
    if (tags.length === 0) tags.push({ label: "Inconsistent Routine", emoji: "📊", color: "bg-gray-100 text-gray-600" });
    return tags;
  };

  // ── Habit Drift Detection ─────────────────────────────
  const getDrifts = () => {
    if (logs.length < 4) return [];
    const sorted = [...logs].sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
    const recent = sorted.slice(-3);
    const older = sorted.slice(-6, -3);
    if (older.length === 0) return [];
    const drifts = [];
    const avg = (arr, key) => arr.reduce((s, l) => s + Number(l[key]), 0) / arr.length;

    const sleepDiff = avg(recent, "sleep") - avg(older, "sleep");
    const waterDiff = avg(recent, "water") - avg(older, "water");
    const stepsDiff = avg(recent, "steps") - avg(older, "steps");

    if (sleepDiff <= -0.5) drifts.push({ icon: "😴", text: `Sleep dropped by ${Math.abs(sleepDiff).toFixed(1)}h recently.`, color: "text-red-500", bg: "bg-red-50" });
    if (sleepDiff >= 0.5) drifts.push({ icon: "😴", text: `Sleep improved by ${sleepDiff.toFixed(1)}h recently. Great!`, color: "text-green-600", bg: "bg-green-50" });
    if (waterDiff <= -0.3) drifts.push({ icon: "💧", text: `Water intake dropped by ${Math.abs(waterDiff).toFixed(1)}L recently.`, color: "text-red-500", bg: "bg-red-50" });
    if (waterDiff >= 0.3) drifts.push({ icon: "💧", text: `Hydration improved by ${waterDiff.toFixed(1)}L recently. Keep it up!`, color: "text-green-600", bg: "bg-green-50" });
    if (stepsDiff <= -1000) drifts.push({ icon: "🚶", text: `Step count declining — down ${Math.abs(stepsDiff).toLocaleString()} steps recently.`, color: "text-red-500", bg: "bg-red-50" });
    if (stepsDiff >= 1000) drifts.push({ icon: "🚶", text: `Activity improving — up ${stepsDiff.toLocaleString()} steps recently!`, color: "text-green-600", bg: "bg-green-50" });

    // consecutive decline
    const last4Steps = sorted.slice(-4).map(l => l.steps);
    const declining = last4Steps.every((v, i) => i === 0 || v < last4Steps[i - 1]);
    if (declining) drifts.push({ icon: "📉", text: `Steps declining for ${last4Steps.length} consecutive days.`, color: "text-amber-600", bg: "bg-amber-50" });

    return drifts;
  };

  const lifestyleTags = getLifestyleTag();
  const drifts = getDrifts();
  const healthScore = latest ? (() => {
    let score = 0;
    if (latest.sleep >= 7) score += 25; else if (latest.sleep >= 5) score += 15; else score += 5;
    if (latest.water >= 2.5) score += 25; else if (latest.water >= 1.5) score += 15; else score += 5;
    if (latest.steps >= 10000) score += 25; else if (latest.steps >= 5000) score += 15; else score += 5;
    const m = latest.mood?.toLowerCase();
    if (m === "happy") score += 25; else if (m === "good") score += 20; else if (m === "neutral") score += 15; else score += 5;
    return score;
  })() : 0;

  const riskLevel = healthScore >= 70 ? "green" : healthScore >= 40 ? "yellow" : "red";
  const riskText = healthScore >= 70 ? "Excellent" : healthScore >= 40 ? "Needs Attention" : "Health Risk";
  const scoreColor = riskLevel === "green" ? "from-emerald-400 to-green-500" : riskLevel === "yellow" ? "from-amber-400 to-orange-500" : "from-red-400 to-rose-500";
  const scoreRing = riskLevel === "green" ? "#10b981" : riskLevel === "yellow" ? "#f59e0b" : "#ef4444";

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Good morning, {user.name || "there"}! 👋</h1>
          <p className="text-gray-500 text-sm mt-0.5">Here's your health overview for today</p>
        </div>
        <div className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r ${scoreColor} text-white shadow-lg text-sm font-medium`}>
          {riskLevel === "green" ? <TrendingUp className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{healthScore}/100 — {riskText}</span>
        </div>
      </div>

      {/* Health Score Card */}
      {logs.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-6">
          {/* Circle */}
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="10" />
              <circle cx="50" cy="50" r="42" fill="none" stroke={scoreRing} strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - healthScore / 100)}`}
                className="transition-all duration-700" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-gray-800">{healthScore}</span>
              <span className="text-[10px] text-gray-400">/100</span>
            </div>
          </div>
          {/* Score details */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base font-bold text-gray-800">Health Score</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold text-white bg-gradient-to-r ${scoreColor}`}>{riskText}</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              {healthScore >= 70 ? "Great job! Your health habits are on track 💪" : healthScore >= 40 ? "You're doing okay. Small improvements can make a big difference 👍" : "Needs improvement. Focus on sleep, water and activity ⚠️"}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Sleep", val: latest?.sleep >= 7 ? 25 : latest?.sleep >= 5 ? 15 : 5, max: 25, color: "bg-violet-400" },
                { label: "Water", val: latest?.water >= 2.5 ? 25 : latest?.water >= 1.5 ? 15 : 5, max: 25, color: "bg-blue-400" },
                { label: "Steps", val: latest?.steps >= 10000 ? 25 : latest?.steps >= 5000 ? 15 : 5, max: 25, color: "bg-emerald-400" },
                { label: "Mood", val: ["happy"].includes(latest?.mood) ? 25 : ["good"].includes(latest?.mood) ? 20 : ["neutral"].includes(latest?.mood) ? 15 : 5, max: 25, color: "bg-pink-400" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="text-[10px] text-gray-500 mb-1">{s.label} {s.val}/{s.max}</div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${s.color} rounded-full transition-all duration-700`} style={{ width: `${(s.val / s.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Moon}
          value={logs.length ? `${todayData.sleep}h` : "—"}
          label="Sleep"
          sub={logs.length ? `Avg ${avgSleep}h/day` : "No data yet"}
          progress={(todayData.sleep / 10) * 100}
          gradient="bg-gradient-to-r from-violet-400 to-indigo-500"
          border="border-violet-100"
          iconBg="bg-gradient-to-br from-violet-400 to-indigo-500"
        />
        <StatCard
          icon={Droplets}
          value={logs.length ? `${todayData.water}L` : "—"}
          label="Water"
          sub={logs.length ? `Avg ${avgWater}L/day` : "No data yet"}
          progress={(todayData.water / 4) * 100}
          gradient="bg-gradient-to-r from-blue-400 to-cyan-500"
          border="border-blue-100"
          iconBg="bg-gradient-to-br from-blue-400 to-cyan-500"
        />
        <StatCard
          icon={Footprints}
          value={logs.length ? `${(todayData.steps / 1000).toFixed(1)}K` : "—"}
          label="Steps"
          sub={logs.length ? `Avg ${(avgSteps / 1000).toFixed(1)}K/day` : "No data yet"}
          progress={(todayData.steps / 15000) * 100}
          gradient="bg-gradient-to-r from-emerald-400 to-green-500"
          border="border-emerald-100"
          iconBg="bg-gradient-to-br from-emerald-400 to-green-500"
        />
        <StatCard
          icon={Smile}
          value={logs.length ? moodEmojis[todayData.mood - 1] : "—"}
          label="Mood"
          sub={logs.length ? topMood : "No data yet"}
          progress={(todayData.mood / 5) * 100}
          gradient="bg-gradient-to-r from-pink-400 to-rose-500"
          border="border-pink-100"
          iconBg="bg-gradient-to-br from-pink-400 to-rose-500"
        />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Weekly Trends
          </h2>
          <div className="flex items-center gap-3">
            <button onClick={fetchData} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
              ↻ Refresh
            </button>
            <Link to="/history" className="text-xs text-green-600 hover:text-green-700 flex items-center gap-1 font-medium">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={healthData.length ? healthData : []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "none",
                borderRadius: "12px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line type="monotone" dataKey="sleep" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} name="Sleep (hrs)" />
            <Line type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} name="Water (L)" />
            <Line type="monotone" dataKey="mood" stroke="#ec4899" strokeWidth={2.5} dot={{ r: 3 }} name="Mood (1-5)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Insights + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            Smart Insights
          </h2>
          <div className="space-y-3">
            {[
              {
                icon: Moon, bg: "bg-violet-50", color: "text-violet-600", title: "Sleep",
                desc: logs.length
                  ? Number(avgSleep) >= 8 ? `Averaging ${avgSleep}h. Excellent sleep!`
                  : Number(avgSleep) >= 7 ? `Averaging ${avgSleep}h. Good sleep, keep it up!`
                  : Number(avgSleep) >= 5 ? `Averaging ${avgSleep}h. Below optimal — aim for 7–8h.`
                  : `Averaging ${avgSleep}h. Critically low sleep. Prioritize rest!`
                  : "No sleep data yet."
              },
              {
                icon: Droplets, bg: "bg-blue-50", color: "text-blue-600", title: "Hydration",
                desc: logs.length
                  ? Number(avgWater) >= 3 ? `Averaging ${avgWater}L. Excellent hydration!`
                  : Number(avgWater) >= 2 ? `Averaging ${avgWater}L daily. Good, try to reach 2.5L.`
                  : `Averaging ${avgWater}L. Low hydration — drink more water!`
                  : "No water data yet."
              },
              {
                icon: Footprints, bg: "bg-emerald-50", color: "text-emerald-600", title: "Activity",
                desc: logs.length
                  ? avgSteps >= 10000 ? `Averaging ${(avgSteps/1000).toFixed(1)}K steps. Goal achieved!`
                  : avgSteps >= 7000 ? `Averaging ${(avgSteps/1000).toFixed(1)}K steps. Close to your 10K goal!`
                  : avgSteps >= 4000 ? `Averaging ${(avgSteps/1000).toFixed(1)}K steps. Try to walk more daily.`
                  : `Averaging ${(avgSteps/1000).toFixed(1)}K steps. Very low activity — take short walks!`
                  : "No steps data yet."
              },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className={`w-8 h-8 ${item.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-800">{item.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Recommendations
          </h2>
          <div className="space-y-3">
            {[
              {
                label: "Sleep Quality",
                status: Number(avgSleep) >= 7 ? "Good" : Number(avgSleep) >= 5 ? "Fair" : "Poor",
                statusColor: Number(avgSleep) >= 7 ? "bg-emerald-100 text-emerald-700" : Number(avgSleep) >= 5 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700",
                tip: Number(avgSleep) >= 7 ? "Maintain consistent bedtime routine" : "Try sleeping 30 min earlier each night"
              },
              {
                label: "Hydration",
                status: Number(avgWater) >= 2.5 ? "Excellent" : Number(avgWater) >= 2 ? "Good" : "Low",
                statusColor: Number(avgWater) >= 2.5 ? "bg-emerald-100 text-emerald-700" : Number(avgWater) >= 2 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700",
                tip: Number(avgWater) >= 2.5 ? "You're well hydrated!" : "Keep a water bottle nearby throughout the day"
              },
              {
                label: "Activity",
                status: avgSteps >= 10000 ? "Excellent" : avgSteps >= 7000 ? "Good" : avgSteps >= 4000 ? "Moderate" : "Low",
                statusColor: avgSteps >= 10000 ? "bg-emerald-100 text-emerald-700" : avgSteps >= 7000 ? "bg-blue-100 text-blue-700" : avgSteps >= 4000 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700",
                tip: avgSteps >= 10000 ? "Outstanding! Keep up the activity" : "Try to add a 15-min walk to your routine"
              },
              {
                label: "Mental Wellbeing",
                status: topMood === "happy" ? "Excellent" : topMood === "good" ? "Good" : topMood === "neutral" ? "Okay" : "Low",
                statusColor: topMood === "happy" ? "bg-emerald-100 text-emerald-700" : topMood === "good" ? "bg-blue-100 text-blue-700" : topMood === "neutral" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700",
                tip: topMood === "happy" || topMood === "good" ? "Mood has been consistently positive" : "Try light exercise or meditation to boost mood"
              },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div>
                  <div className="text-sm font-medium text-gray-800">{item.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.tip}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${item.statusColor} whitespace-nowrap ml-3`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lifestyle + Habit Drift */}
      {logs.length >= 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Lifestyle Classification */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
              🏷️ Your Lifestyle Profile
            </h2>
            <div className="flex flex-wrap gap-2">
              {lifestyleTags?.map((tag, i) => (
                <span key={i} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${tag.color}`}>
                  {tag.emoji} {tag.label}
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4">Based on your last {Math.min(logs.length, 7)} days of data.</p>
          </div>

          {/* Habit Drift */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
              📈 Habit Drift Detection
            </h2>
            {drifts.length === 0 ? (
              <p className="text-sm text-gray-400">Your habits are stable. Keep it up! 👏</p>
            ) : (
              <div className="space-y-2">
                {drifts.map((d, i) => (
                  <div key={i} className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl ${d.bg}`}>
                    <span className="text-base">{d.icon}</span>
                    <span className={`text-xs font-medium ${d.color}`}>{d.text}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-400 mt-4">Comparing last 3 days vs previous 3 days.</p>
          </div>
        </div>
      )}

      {/* Health Records Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Health Records</h2>
          <span className="text-xs text-gray-400">{logs.length} record{logs.length !== 1 ? "s" : ""}</span>
        </div>
        {logs.length === 0 ? (
          <p className="text-sm text-gray-400">No data available. Start by adding health data.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  <th className="px-4 py-3 rounded-l-xl">Date</th>
                  <th className="px-4 py-3">Sleep</th>
                  <th className="px-4 py-3">Water</th>
                  <th className="px-4 py-3">Steps</th>
                  <th className="px-4 py-3 rounded-r-xl">Mood</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-600">{parseLocalDate(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                    <td className="px-4 py-3">😴 {item.sleep}h</td>
                    <td className="px-4 py-3">💧 {item.water}L</td>
                    <td className="px-4 py-3">🚶 {item.steps.toLocaleString()}</td>
                    <td className="px-4 py-3 capitalize">😊 {item.mood}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
