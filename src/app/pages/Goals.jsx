import { useState, useEffect } from "react";
import { Target, Plus, Trash2, Check, Moon, Droplets, Footprints, Smile, Flame, Trophy } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../api";

const iconMap = { Moon, Droplets, Footprints, Smile, Flame, Trophy, Target };
const colorMap = {
  violet: "from-violet-400 to-indigo-500",
  blue: "from-blue-400 to-cyan-500",
  green: "from-green-400 to-emerald-500",
  pink: "from-pink-400 to-rose-500",
  orange: "from-orange-400 to-amber-500",
};

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", target: "", current: "", unit: "", deadline: "Daily", icon: "Target", color: "green" });

  useEffect(() => {
    apiFetch("/api/goals/").then((res) => res?.json()).then((data) => {
      if (Array.isArray(data)) setGoals(data);
    });
  }, []);

  const addGoal = async () => {
    if (!form.title || !form.target) return;
    const res = await apiFetch("/api/goals/", {
      method: "POST",
      body: JSON.stringify({ ...form, target: Number(form.target), current: Number(form.current) || 0 }),
    });
    const newGoal = await res?.json();
    if (newGoal?.id) {
      setGoals((prev) => [...prev, newGoal]);
      setForm({ title: "", target: "", current: "", unit: "", deadline: "Daily", icon: "Target", color: "green" });
      setShowForm(false);
      toast.success("Goal added!");
    }
  };

  const updateProgress = async (id, delta) => {
    const goal = goals.find((g) => g.id === id);
    const newCurrent = Math.min(Math.max(0, Number(goal.current) + delta), Number(goal.target));
    await apiFetch(`/api/goals/${id}`, { method: "PUT", body: JSON.stringify({ current: newCurrent }) });
    setGoals((prev) => prev.map((g) => g.id === id ? { ...g, current: newCurrent } : g));
  };

  const deleteGoal = async (id) => {
    await apiFetch(`/api/goals/${id}`, { method: "DELETE" });
    setGoals((prev) => prev.filter((g) => g.id !== id));
    toast.success("Goal removed");
  };

  const completed = goals.filter((g) => g.current >= g.target).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Target className="w-6 h-6 text-green-500" /> Health Goals
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{completed}/{goals.length} goals completed today</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-green-200 transition-all">
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-center">
          <div className="text-2xl font-bold text-gray-900">{goals.length}</div>
          <div className="text-xs text-gray-500 mt-0.5">Total Goals</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-green-100 shadow-sm text-center">
          <div className="text-2xl font-bold text-green-600">{completed}</div>
          <div className="text-xs text-gray-500 mt-0.5">Completed</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm text-center">
          <div className="text-2xl font-bold text-amber-600">{goals.length - completed}</div>
          <div className="text-xs text-gray-500 mt-0.5">In Progress</div>
        </div>
      </div>

      {/* Add Goal Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-5 border border-green-100 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-gray-800">New Goal</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Goal title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
            <input placeholder="Unit (hrs, L, steps...)" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
            <input type="number" placeholder="Target value" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
            <input type="number" placeholder="Current value (optional)" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div className="flex gap-2">
            <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400">
              {Object.keys(colorMap).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="flex-1 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400">
              {["Daily", "Weekly", "Monthly"].map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={addGoal} className="flex-1 py-2.5 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl text-sm font-semibold hover:shadow-md transition-all">
              Save Goal
            </button>
            <button onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Goals List */}
      <div className="space-y-3">
        {goals.map((goal) => {
          const Icon = iconMap[goal.icon] || Target;
          const pct = Math.min((goal.current / goal.target) * 100, 100);
          const done = goal.current >= goal.target;
          const step = goal.unit === "steps" ? 500 : goal.unit === "kcal" ? 50 : 0.5;
          return (
            <div key={goal.id} className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all ${done ? "border-green-200" : "border-gray-100"}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${colorMap[goal.color]} rounded-xl flex items-center justify-center shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                      {goal.title}
                      {done && <Check className="w-4 h-4 text-green-500" />}
                    </div>
                    <div className="text-xs text-gray-400">{goal.deadline} goal</div>
                  </div>
                </div>
                <button onClick={() => deleteGoal(goal.id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                <span>{goal.current}{goal.unit} / {goal.target}{goal.unit}</span>
                <span className={`font-semibold ${done ? "text-green-600" : "text-gray-700"}`}>{Math.round(pct)}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div className={`h-full bg-gradient-to-r ${colorMap[goal.color]} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
              </div>

              {!done && (
                <div className="flex items-center gap-2">
                  <button onClick={() => updateProgress(goal.id, -step)}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 transition-all">
                    -{step}{goal.unit}
                  </button>
                  <button onClick={() => updateProgress(goal.id, step)}
                    className={`flex-1 py-1.5 bg-gradient-to-r ${colorMap[goal.color]} text-white rounded-lg text-xs font-semibold hover:shadow-md transition-all`}>
                    +{step}{goal.unit} Progress
                  </button>
                </div>
              )}
              {done && (
                <div className="text-center text-xs font-semibold text-green-600 bg-green-50 rounded-lg py-1.5">
                  🎉 Goal Completed!
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
