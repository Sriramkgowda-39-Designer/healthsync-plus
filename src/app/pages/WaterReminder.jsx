import { useState, useEffect, useRef } from "react";
import { Droplets, Plus, Minus, RotateCcw, Bell, Check } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../api";

const cupSizes = [
  { label: "Small", amount: 150, emoji: "🥤" },
  { label: "Medium", amount: 250, emoji: "🧃" },
  { label: "Large", amount: 500, emoji: "🍶" },
  { label: "Bottle", amount: 750, emoji: "💧" },
];

const reminderIntervals = ["30 min", "1 hour", "2 hours", "3 hours"];

const intervalMs = { "30 min": 30 * 60 * 1000, "1 hour": 60 * 60 * 1000, "2 hours": 2 * 60 * 60 * 1000, "3 hours": 3 * 60 * 60 * 1000 };



export default function WaterReminder() {
  const [logs, setLogs] = useState([]);
  const [goal, setGoal] = useState(3000);
  const [reminder, setReminder] = useState("1 hour");
  const [reminderOn, setReminderOn] = useState(false);
  const timerRef = useRef(null);

  const intake = logs.reduce((sum, l) => sum + l.amount, 0);

  useEffect(() => {
    apiFetch("/api/water/").then((res) => res?.json()).then((data) => {
      if (data?.logs) setLogs(data.logs);
      if (data?.goal) setGoal(data.goal);
    });
  }, []);

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!reminderOn) return;
    const ms = intervalMs[reminder];
    let count = 0;
    const maxReminders = 3;
    timerRef.current = setInterval(() => {
      if (count >= maxReminders) {
        clearInterval(timerRef.current);
        setReminderOn(false);
        return;
      }
      if (Notification.permission === "granted") {
        new Notification("💧 Water Reminder", { body: `Time to drink water! You've had ${(intake / 1000).toFixed(1)}L so far today.`, icon: "/favicon.ico" });
      } else {
        toast("💧 Time to drink water!");
      }
      count++;
    }, ms);
    return () => clearInterval(timerRef.current);
  }, [reminderOn, reminder]);

  const addWater = async (amount) => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const res = await apiFetch("/api/water/", { method: "POST", body: JSON.stringify({ amount, time }) });
    const newLog = await res?.json();
    if (newLog?.id) {
      setLogs((prev) => [newLog, ...prev]);
      if (intake + amount >= goal) toast.success("🎉 Daily water goal reached!");
      else toast.success(`+${amount}ml added`);
    }
  };

  const removeLastLog = async () => {
    if (logs.length === 0) return;
    const last = logs[0];
    await apiFetch(`/api/water/${last.id}`, { method: "DELETE" });
    setLogs((prev) => prev.slice(1));
    toast.success("Last entry removed");
  };

  const reset = async () => {
    await apiFetch("/api/water/reset", { method: "DELETE" });
    setLogs([]);
    toast.success("Daily intake reset");
  };

  const handleGoalChange = async (val) => {
    setGoal(val);
    await apiFetch("/api/water/goal", { method: "POST", body: JSON.stringify({ goal: val }) });
  };

  const pct = Math.min((intake / goal) * 100, 100);
  const remaining = Math.max(goal - intake, 0);

  const getColor = () => {
    if (pct >= 100) return "from-green-400 to-emerald-500";
    if (pct >= 60) return "from-blue-400 to-cyan-500";
    if (pct >= 30) return "from-sky-400 to-blue-400";
    return "from-slate-300 to-slate-400";
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Droplets className="w-6 h-6 text-blue-500" /> Water Tracker
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Stay hydrated throughout the day</p>
      </div>

      {/* Main tracker */}
      <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm text-center">
        {/* Circle progress */}
        <div className="relative w-44 h-44 mx-auto mb-5">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="url(#waterGrad)" strokeWidth="8"
              strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 42}`}
              strokeDashoffset={`${2 * Math.PI * 42 * (1 - pct / 100)}`}
              className="transition-all duration-700" />
            <defs>
              <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Droplets className="w-6 h-6 text-blue-400 mb-1" />
            <div className="text-2xl font-bold text-gray-900">{(intake / 1000).toFixed(2)}L</div>
            <div className="text-xs text-gray-400">{Math.round(pct)}% of goal</div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 text-sm mb-5">
          <div className="text-center">
            <div className="font-bold text-blue-600">{(goal / 1000).toFixed(1)}L</div>
            <div className="text-xs text-gray-400">Daily Goal</div>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center">
            <div className="font-bold text-gray-700">{(remaining / 1000).toFixed(2)}L</div>
            <div className="text-xs text-gray-400">Remaining</div>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center">
            <div className="font-bold text-green-600">{logs.length}</div>
            <div className="text-xs text-gray-400">Logs today</div>
          </div>
        </div>

        {/* Goal slider */}
        <div className="mb-5">
          <label className="text-xs text-gray-500 mb-1 block">Daily Goal: {(goal / 1000).toFixed(1)}L</label>
          <input type="range" min="1000" max="5000" step="250" value={goal}
            onChange={(e) => handleGoalChange(Number(e.target.value))}
            className="w-full accent-blue-500" />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>1L</span><span>5L</span>
          </div>
        </div>

        {/* Cup size buttons */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {cupSizes.map((cup) => (
            <button key={cup.label} onClick={() => addWater(cup.amount)}
              className="flex flex-col items-center gap-1 p-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all hover:scale-105 active:scale-95">
              <span className="text-xl">{cup.emoji}</span>
              <span className="text-xs font-semibold text-blue-700">{cup.amount}ml</span>
              <span className="text-[10px] text-gray-500">{cup.label}</span>
            </button>
          ))}
        </div>

        {/* Custom amount */}
        <div className="flex gap-2">
          <button onClick={removeLastLog} disabled={logs.length === 0}
            className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 disabled:opacity-40 transition-all flex items-center gap-1.5">
            <Minus className="w-4 h-4" /> Undo
          </button>
          <button onClick={() => addWater(200)}
            className={`flex-1 py-2.5 bg-gradient-to-r ${getColor()} text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2`}>
            <Plus className="w-4 h-4" /> Add 200ml
          </button>
          <button onClick={reset}
            className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {/* Reminder Settings */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-500" /> Drink Reminders
          </h3>
          <button onClick={() => {
              if (!reminderOn && Notification.permission !== "granted") {
                Notification.requestPermission();
              }
              setReminderOn(!reminderOn);
              toast.success(reminderOn ? "Reminders off" : `Reminders set every ${reminder}!`);
            }}
            className={`relative w-11 h-6 rounded-full transition-all ${reminderOn ? "bg-blue-500" : "bg-gray-200"}`}>
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${reminderOn ? "left-5" : "left-0.5"}`} />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {reminderIntervals.map((r) => (
            <button key={r} onClick={() => setReminder(r)}
              className={`py-2 rounded-xl text-xs font-medium transition-all
                ${reminder === r ? "bg-blue-500 text-white shadow-sm" : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"}`}>
              {r}
            </button>
          ))}
        </div>
        {reminderOn && (
          <div className="mt-3 flex items-center gap-2 text-xs text-blue-600 bg-blue-50 rounded-xl p-3">
            <Check className="w-4 h-4" /> Reminders set every {reminder}
          </div>
        )}
      </div>

      {/* Log history */}
      {logs.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Today's Log</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {logs.map((log, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-gray-700">+{log.amount}ml</span>
                </div>
                <span className="text-xs text-gray-400">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
