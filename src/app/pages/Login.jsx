import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router";
import { Activity, Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";

function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const PARTICLE_COUNT = 80;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      z: Math.random() * 800 + 200,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      vz: (Math.random() - 0.5) * 1.5,
      r: Math.random() * 2 + 1,
      color: `hsl(${Math.random() * 60 + 140}, 70%, 60%)`, // green-blue range
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const fov = 600;

      // draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const ax = cx + (a.x - cx) * (fov / a.z);
          const ay = cy + (a.y - cy) * (fov / a.z);
          const bx = cx + (b.x - cx) * (fov / b.z);
          const by = cy + (b.y - cy) * (fov / b.z);
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = `rgba(100, 200, 150, ${(1 - dist / 100) * 0.3})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // draw particles
      particles.forEach((p) => {
        const scale = fov / p.z;
        const sx = cx + (p.x - cx) * scale;
        const sy = cy + (p.y - cy) * scale;
        const sr = p.r * scale;
        const alpha = Math.min(1, (800 - p.z) / 600 + 0.2);

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, sr), 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace("hsl", "hsla").replace(")", `, ${alpha})`);
        ctx.fill();

        // update
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.z < 100 || p.z > 1000) p.vz *= -1;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full" style={{ zIndex: 0 }} />;
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch {
      setError("Cannot connect to server. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-950 to-blue-950 flex items-center justify-center p-4 relative overflow-hidden">
      <ParticleCanvas />
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center relative" style={{ zIndex: 1 }}>

        {/* Left panel */}
        <div className="hidden md:block">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-blue-500 rounded-3xl blur-3xl opacity-20" />
            <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-10 shadow-xl border border-white/20">
              <div className="flex flex-col items-center text-center gap-5">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-3xl flex items-center justify-center shadow-lg shadow-green-200">
                  <Activity className="w-11 h-11 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                    Track Your Health Journey
                  </h2>
                  <p className="text-gray-300 text-sm mt-2 leading-relaxed">
                    Monitor sleep, hydration, activity, and mood all in one place.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full mt-2">
                  {[
                    { emoji: "😴", label: "Sleep Tracking", bg: "from-violet-100 to-violet-50" },
                    { emoji: "💧", label: "Hydration", bg: "from-blue-100 to-blue-50" },
                    { emoji: "🚶", label: "Activity", bg: "from-emerald-100 to-emerald-50" },
                    { emoji: "😊", label: "Mood", bg: "from-pink-100 to-pink-50" },
                  ].map((item) => (
                    <div key={item.label} className={`bg-gradient-to-br ${item.bg} rounded-2xl p-4 text-center`}>
                      <div className="text-2xl">{item.emoji}</div>
                      <div className="text-xs text-gray-600 mt-1.5 font-medium">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-10 shadow-xl border border-white/20">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-xl flex items-center justify-center shadow-md shadow-green-200">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              HealthSync+
            </span>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
          <p className="text-gray-300 text-sm mb-7">Sign in to continue tracking your health</p>

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                <input type="checkbox" className="rounded border-gray-300 text-green-500 focus:ring-green-400" />
                Remember me
              </label>
              <a href="#" className="text-green-400 hover:text-green-300 font-medium">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-green-200 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : "Sign In"}
            </button>

            <p className="text-center text-sm text-gray-300">
              Don't have an account?{" "}
              <Link to="/register" className="text-green-400 hover:text-green-300 font-medium">Sign up</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}