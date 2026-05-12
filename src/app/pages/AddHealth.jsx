import { useState } from "react";
import { useNavigate } from "react-router";
import { apiFetch } from "../api";
import { Moon, Droplets, Footprints, Smile, Save, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";

const moodOptions = [
  { value: 1, emoji: "😢", label: "Very Bad" },
  { value: 2, emoji: "😕", label: "Bad" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😊", label: "Excellent" },
];

export default function AddHealth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toLocaleDateString("en-CA"), // YYYY-MM-DD in local time
    sleep: "",
    water: "",
    steps: "",
    mood: 3,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const moodLabels = { 1: "bad", 2: "sad", 3: "neutral", 4: "good", 5: "happy" };
      const res = await apiFetch("/api/health/", {
        method: "POST",
        body: JSON.stringify({ ...formData, mood: moodLabels[formData.mood] }),
      });
      if (!res.ok) throw new Error();
      toast.success("Health data saved successfully!");
      setTimeout(() => navigate("/"), 800);
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputBase = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all focus:bg-white";

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in duration-300">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Health Data</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track your daily health metrics</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" /> Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={`${inputBase} focus:ring-green-400`}
            required
          />
        </div>

        {/* Sleep + Water */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
              <Moon className="w-4 h-4 text-violet-500" /> Sleep Hours
            </label>
            <div className="relative">
              <input
                type="number" step="0.5" min="0" max="24"
                value={formData.sleep}
                onChange={(e) => setFormData({ ...formData, sleep: e.target.value })}
                className={`${inputBase} focus:ring-violet-400 pr-14`}
                placeholder="8.0" required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">hrs</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Recommended: 7–9 hours</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-500" /> Water Intake
            </label>
            <div className="relative">
              <input
                type="number" step="0.1" min="0" max="10"
                value={formData.water}
                onChange={(e) => setFormData({ ...formData, water: e.target.value })}
                className={`${inputBase} focus:ring-blue-400 pr-14`}
                placeholder="2.5" required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">L</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Recommended: 2–3 liters</p>
          </div>
        </div>

        {/* Steps */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
            <Footprints className="w-4 h-4 text-emerald-500" /> Steps Count
          </label>
          <div className="relative">
            <input
              type="number" min="0"
              value={formData.steps}
              onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
              className={`${inputBase} focus:ring-emerald-400 pr-16`}
              placeholder="10000" required
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">steps</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Goal: 10,000 steps</p>
        </div>

        {/* Mood */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <Smile className="w-4 h-4 text-pink-500" /> How are you feeling?
          </label>
          <div className="grid grid-cols-5 gap-2">
            {moodOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFormData({ ...formData, mood: option.value })}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all duration-200
                  ${formData.mood === option.value
                    ? "border-pink-400 bg-pink-50 shadow-md scale-105"
                    : "border-gray-200 bg-gray-50 hover:border-pink-200 hover:bg-pink-50/50"
                  }`}
              >
                <span className="text-2xl">{option.emoji}</span>
                <span className="text-[10px] text-gray-600 font-medium">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-4 border border-green-100">
          <p className="text-xs font-semibold text-gray-700 mb-2">💡 Quick Tips</p>
          <ul className="space-y-1.5 text-xs text-gray-500">
            <li>• Log at the same time each day for consistency</li>
            <li>• Keep a water bottle nearby to stay hydrated</li>
            <li>• Aim for 7–9 hours of sleep for optimal recovery</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-green-200 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? "Saving..." : "Save Health Data"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}