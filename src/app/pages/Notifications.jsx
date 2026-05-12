import { useState, useEffect } from "react";
import { Bell, Check, Trash2, Trophy, AlertTriangle, Info, Brain } from "lucide-react";
import { apiFetch } from "../api";

const typeMap = {
  warning: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50" },
  success: { icon: Trophy, color: "text-green-500", bg: "bg-green-50" },
  info: { icon: Info, color: "text-blue-500", bg: "bg-blue-50" },
};

const priorityStyle = {
  high: "border-l-4 border-l-red-400",
  medium: "border-l-4 border-l-amber-400",
  low: "border-l-4 border-l-green-400",
};

const priorityBadge = {
  high: "bg-red-100 text-red-600",
  medium: "bg-amber-100 text-amber-600",
  low: "bg-green-100 text-green-600",
};

const categoryEmoji = {
  sleep: "😴", hydration: "💧", activity: "🚶", mental: "❤️", general: "⚠️",
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");

  const fetchNotifications = async () => {
    const res = await apiFetch("/api/notifications/");
    const data = await res?.json();
    if (Array.isArray(data)) setNotifications(data);
  };

  useEffect(() => { fetchNotifications(); }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const filtered = filter === "unread" ? notifications.filter((n) => !n.is_read) : notifications;

  const markRead = async (id) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: "PUT" });
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await apiFetch("/api/notifications/read-all", { method: "PUT" });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const deleteNotif = async (id) => {
    await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Brain className="w-6 h-6 text-green-500" /> AI Health Insights
            {unreadCount > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Smart suggestions based on your health data</p>
        </div>
    {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1">
            <Check className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {["all", "unread"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize
              ${filter === f ? "bg-green-500 text-white shadow-sm" : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"}`}>
            {f} {f === "unread" && unreadCount > 0 && `(${unreadCount})`}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No notifications</p>
            <p className="text-sm mt-1">You're all caught up!</p>
          </div>
        ) : (
          filtered.map((n) => {
            const { icon: Icon, color, bg } = typeMap[n.type] || typeMap["info"];
            return (
              <div key={n.id}
                className={`bg-white rounded-2xl p-4 border transition-all hover:shadow-md flex items-start gap-4
                  ${n.is_read ? "border-gray-100 opacity-60" : "border-gray-100 shadow-sm"} ${priorityStyle[n.priority] || ""}`}>
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className={`text-sm font-semibold ${n.is_read ? "text-gray-500" : "text-gray-900"}`}>{n.title}</p>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {n.category && <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">{categoryEmoji[n.category]} {n.category}</span>}
                      {n.priority && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityBadge[n.priority]}`}>{n.priority}</span>}
                      {!n.is_read && <span className="w-2 h-2 bg-green-500 rounded-full" />}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1.5">{new Date(n.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <div className="flex flex-col gap-1 flex-shrink-0">
                  {!n.is_read && (
                    <button onClick={() => markRead(n.id)} className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-all">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => deleteNotif(n.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
