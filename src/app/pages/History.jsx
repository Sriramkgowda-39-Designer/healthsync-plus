import { useState, useEffect } from "react";
import { Calendar, TrendingUp, Moon, Droplets, Footprints, Smile } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiFetch } from "../api";

const tooltipStyle = {
  backgroundColor: "#fff",
  border: "none",
  borderRadius: "12px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  fontSize: "12px",
};

export default function History() {
  const [timeRange, setTimeRange] = useState("week");
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      const res = await apiFetch("/api/health/history");
      const result = await res.json();
      if (Array.isArray(result)) setLogs(result);
    };
    fetchHistory();
  }, []);

  const moodMap = { happy: 5, good: 4, neutral: 3, sad: 2, bad: 1 };

  const parseLocalDate = (dateStr) => {
    const d = new Date(dateStr);
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  };

  const weeklyData = [...logs]
    .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date))
    .slice(-7)
    .map((log) => ({
      day: parseLocalDate(log.date).toLocaleDateString("en-US", { weekday: "short" }),
      sleep: log.sleep,
      water: log.water,
      steps: log.steps,
      mood: moodMap[log.mood?.toLowerCase()] ?? 3,
    }));

  const monthlyData = [
    logs.slice(0, 7), logs.slice(7, 14), logs.slice(14, 21), logs.slice(21, 28),
  ].map((week, i) => ({
    week: `Week ${i + 1}`,
    sleep: week.length ? +(week.reduce((s, d) => s + d.sleep, 0) / week.length).toFixed(1) : 0,
    water: week.length ? +(week.reduce((s, d) => s + d.water, 0) / week.length).toFixed(1) : 0,
    steps: week.length ? Math.round(week.reduce((s, d) => s + d.steps, 0) / week.length) : 0,
    mood: week.length ? +(week.reduce((s, d) => s + (moodMap[d.mood?.toLowerCase()] ?? 3), 0) / week.length).toFixed(1) : 0,
  }));

  const data = timeRange === "week" ? weeklyData : monthlyData;
  const xKey = timeRange === "week" ? "day" : "week";

  const stats = [
    { icon: Moon, label: "Avg Sleep", value: `${(data.reduce((s, d) => s + d.sleep, 0) / data.length).toFixed(1)}h`, gradient: "from-violet-400 to-indigo-500", border: "border-violet-100" },
    { icon: Droplets, label: "Avg Water", value: `${(data.reduce((s, d) => s + d.water, 0) / data.length).toFixed(1)}L`, gradient: "from-blue-400 to-cyan-500", border: "border-blue-100" },
    { icon: Footprints, label: "Avg Steps", value: `${(data.reduce((s, d) => s + d.steps, 0) / data.length / 1000).toFixed(1)}K`, gradient: "from-emerald-400 to-green-500", border: "border-emerald-100" },
    { icon: Smile, label: "Avg Mood", value: `${(data.reduce((s, d) => s + d.mood, 0) / data.length).toFixed(1)}/5`, gradient: "from-pink-400 to-rose-500", border: "border-pink-100" },
  ];

  if (logs.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        No health data yet. Start logging from the Add Health page.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health History</h1>
          <p className="text-gray-500 text-sm mt-0.5">Track your progress over time</p>
        </div>
        <div className="flex items-center gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100">
          {["week", "month"].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize
                ${timeRange === range
                  ? "bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-md"
                  : "text-gray-500 hover:text-gray-700"
                }`}
            >
              {range === "week" ? "Weekly" : "Monthly"}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className={`bg-white rounded-2xl p-5 shadow-sm border ${stat.border} hover:shadow-md transition-all hover:-translate-y-0.5`}>
            <div className={`w-10 h-10 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-sm text-gray-600 mt-0.5">{stat.label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{timeRange === "week" ? "Last 7 days" : "Last 4 weeks"}</div>
          </div>
        ))}
      </div>

      {/* Line Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-500" /> Sleep & Water Trends
        </h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey={xKey} stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Line type="monotone" dataKey="sleep" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} name="Sleep (hrs)" />
            <Line type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} name="Water (L)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <Footprints className="w-5 h-5 text-emerald-500" /> Steps Activity
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey={xKey} stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <defs>
                <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              <Bar dataKey="steps" fill="url(#stepsGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
            <Smile className="w-5 h-5 text-pink-500" /> Mood Tracking
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey={xKey} stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[0, 5]} />
              <Tooltip contentStyle={tooltipStyle} />
              <defs>
                <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f472b6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              <Bar dataKey="mood" fill="url(#moodGrad)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" /> Progress Summary
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Best Sleep", value: `${Math.max(...data.map(d => d.sleep))}h`, color: "text-violet-600" },
            { label: "Most Active", value: `${Math.max(...data.map(d => d.steps)).toLocaleString()} steps`, color: "text-emerald-600" },
            { label: "Best Hydration", value: `${Math.max(...data.map(d => d.water))}L`, color: "text-blue-600" },
            { label: "Best Mood", value: `${Math.max(...data.map(d => d.mood))}/5`, color: "text-pink-600" },
          ].map((item, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
              <div className="text-xs text-gray-500 mb-1">{item.label}</div>
              <div className={`text-lg font-bold ${item.color}`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
