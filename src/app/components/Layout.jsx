import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { Activity, BarChart3, Plus, User, LogOut, Menu, X, Bell, Target, Calculator, Droplets, Moon, Sun, Trophy, Search, RefreshCw, Calendar, Settings, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { apiFetch } from "../api";

function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      z: Math.random() * 800 + 200,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      vz: (Math.random() - 0.5) * 1,
      r: Math.random() * 1.5 + 0.5,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2, fov = 600;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const ax = cx + (a.x - cx) * (fov / a.z), ay = cy + (a.y - cy) * (fov / a.z);
          const bx = cx + (b.x - cx) * (fov / b.z), by = cy + (b.y - cy) * (fov / b.z);
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 120) {
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
            ctx.strokeStyle = `rgba(34,197,94,${(1 - dist / 120) * 0.12})`;
            ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        const scale = fov / p.z;
        const sx = cx + (p.x - cx) * scale, sy = cy + (p.y - cy) * scale;
        const alpha = Math.min(0.25, (800 - p.z) / 600 * 0.25);
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, p.r * scale), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34,197,94,${alpha})`;
        ctx.fill();
        p.x += p.vx; p.y += p.vy; p.z += p.vz;
        if (p.z < 100 || p.z > 1000) p.vz *= -1;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0, opacity: 0.6 }} />;
}

const navItems = [
  { path: "/", label: "Dashboard", icon: Activity },
  { path: "/add", label: "Add Data", icon: Plus },
  { path: "/history", label: "History", icon: BarChart3 },
  { path: "/goals", label: "Goals", icon: Target },
  { path: "/achievements", label: "Achievements", icon: Trophy },
  { path: "/water", label: "Water Tracker", icon: Droplets },
  { path: "/bmi", label: "BMI Calculator", icon: Calculator },
  { path: "/notifications", label: "Notifications", icon: Bell },
  { path: "/profile", label: "Profile", icon: User },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase() : "?";
  const today = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    apiFetch("/api/profile/").then((r) => r?.json()).then((d) => {
      if (d?.avatar) setAvatarUrl(d.avatar);
    });
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // fetch unread notifications
  useEffect(() => {
    apiFetch("/api/notifications/")
      .then((res) => res?.json())
      .then((data) => { if (Array.isArray(data)) setNotifications(data.filter((n) => !n.is_read).slice(0, 5)); });
  }, [location.pathname]);

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // browser reminders
  useEffect(() => {
    if (!("Notification" in window)) return;

    const setupReminders = () => {
      const waterReminder = setInterval(() => {
        if (Notification.permission === "granted") {
          new Notification("💧 HealthSync+ Reminder", { body: "Time to drink some water! Stay hydrated.", icon: "/favicon.ico" });
        }
      }, 2 * 60 * 60 * 1000);

      const now = new Date();
      const target = new Date();
      target.setHours(22, 0, 0, 0);
      const delay = target - now;
      const todayKey = `sleepReminder_${now.toLocaleDateString("en-CA")}`;

      const sleepReminder = setTimeout(() => {
        if (Notification.permission === "granted" && !localStorage.getItem(todayKey)) {
          new Notification("🌙 HealthSync+ Reminder", { body: "It's getting late. Time to wind down for a good night's sleep!", icon: "/favicon.ico" });
          localStorage.setItem(todayKey, "sent");
        }
      }, delay > 0 ? delay : 0);

      return () => { clearInterval(waterReminder); clearTimeout(sleepReminder); };
    };

    if (Notification.permission === "granted") {
      return setupReminders();
    } else if (Notification.permission !== "denied") {
      // defer until user clicks something
      const handleFirstClick = () => {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            new Notification("💪 HealthSync+ Active!", { body: "Reminders are on. You'll get water & sleep alerts.", icon: "/favicon.ico" });
            setupReminders();
          }
        });
        document.removeEventListener("click", handleFirstClick);
      };
      document.addEventListener("click", handleFirstClick);
      return () => document.removeEventListener("click", handleFirstClick);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    window.location.reload();
  };

  const searchResults = searchQuery.trim() ? navItems.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  ) : [];

  const markRead = async (id) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: "PUT" });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex relative overflow-hidden">
      <ParticleCanvas />
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-r border-gray-100 dark:border-gray-800 shadow-xl z-50 flex flex-col transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:shadow-none`}>

        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-200 group-hover:scale-110 group-hover:shadow-green-300 transition-all duration-200">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent group-hover:from-green-500 group-hover:to-blue-400 transition-all duration-200">
              HealthSync+
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${isActive
                    ? "bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg shadow-green-200"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                  }`}>
                <Icon className={`w-5 h-5 transition-transform duration-200 ${!isActive && "group-hover:scale-110"}`} />
                <span className="text-sm font-medium">{item.label}</span>
                {item.path === "/notifications" && unreadCount > 0 && !isActive && (
                  <span className="ml-auto px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">{unreadCount}</span>
                )}
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70" />}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="px-4 py-5 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 mb-2">
            {avatarUrl ? (
              <img src={avatarUrl} alt="avatar" className="w-9 h-9 rounded-full object-cover shadow" />
            ) : (
              <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xs font-bold shadow">
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{user?.name || user?.email || "User"}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email || ""}</div>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all text-sm">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
            <Menu className="w-5 h-5" />
          </button>

          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-semibold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">HealthSync+</span>
          </div>

          {/* Right side controls */}
          <div className="flex items-center gap-1.5 ml-auto">

            {/* Date indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-xl text-xs text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700">
              <Calendar className="w-3.5 h-3.5" />
              {today}
            </div>

            {/* Global Search */}
            <div className="relative" ref={searchRef}>
              <button onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
                <Search className="w-5 h-5" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-12 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden">
                  <div className="p-3">
                    <input autoFocus value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pages..."
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 text-gray-800 dark:text-gray-200" />
                  </div>
                  {searchResults.length > 0 && (
                    <div className="pb-2">
                      {searchResults.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link key={item.path} to={item.path}
                            onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            <Icon className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  {searchQuery && searchResults.length === 0 && (
                    <div className="px-4 py-3 text-xs text-gray-400">No results found</div>
                  )}
                </div>
              )}
            </div>

            {/* Refresh */}
            <button onClick={handleRefresh}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              <RefreshCw className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`} />
            </button>

            {/* Dark mode toggle */}
            <button onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notification bell */}
            <div className="relative" ref={notifRef}>
              <button onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">AI Insights</span>
                    <Link to="/notifications" onClick={() => setNotifOpen(false)} className="text-xs text-green-600 hover:text-green-700 font-medium">View all</Link>
                  </div>
                  {unreadCount === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">You're all caught up! 🎉</div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                      {notifications.map((n) => (
                        <div key={n.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-start gap-3">
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.priority === "high" ? "bg-red-500" : n.priority === "medium" ? "bg-amber-500" : "bg-green-500"}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">{n.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                          </div>
                          <button onClick={() => markRead(n.id)} className="text-gray-300 hover:text-green-500 transition-colors flex-shrink-0">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {initials}
                  </div>
                )}
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden sm:block" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-52 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                    <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{user?.name || "User"}</div>
                    <div className="text-xs text-gray-400 truncate">{user?.email}</div>
                  </div>
                  <div className="py-1">
                    <Link to="/profile" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <User className="w-4 h-4 text-gray-400" /> View Profile
                    </Link>
                    <Link to="/profile" onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <Settings className="w-4 h-4 text-gray-400" /> Settings
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 max-w-6xl w-full mx-auto pb-24 lg:pb-8">
          <Outlet />
        </main>

        {/* Bottom nav (mobile) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 px-2 py-2 z-30 flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${isActive ? "text-green-600" : "text-gray-400 hover:text-gray-600"}`}>
                <Icon className={`w-5 h-5 transition-transform ${isActive ? "scale-110" : ""}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
                {isActive && <div className="w-1 h-1 rounded-full bg-green-500" />}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
