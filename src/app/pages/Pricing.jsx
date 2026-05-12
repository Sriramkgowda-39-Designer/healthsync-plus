import { useState } from "react";
import { Crown, Check, X, Zap, Shield, BarChart3, Bell, Download, Sparkles, QrCode, Smartphone } from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "",
    description: "Perfect to get started",
    color: "border-gray-200",
    badge: null,
    features: [
      { text: "Basic health tracking", included: true },
      { text: "7-day history", included: true },
      { text: "Sleep, water, steps, mood", included: true },
      { text: "30-day history", included: false },
      { text: "Smart AI insights", included: false },
      { text: "Export reports (PDF/CSV)", included: false },
      { text: "Custom health goals", included: false },
      { text: "Priority support", included: false },
    ],
  },
  {
    id: "monthly",
    name: "Pro Monthly",
    price: 199,
    period: "/month",
    description: "Most flexible plan",
    color: "border-green-400",
    badge: "Popular",
    features: [
      { text: "Everything in Free", included: true },
      { text: "30-day history", included: true },
      { text: "Smart AI insights", included: true },
      { text: "Export reports (PDF/CSV)", included: true },
      { text: "Custom health goals", included: true },
      { text: "Priority support", included: true },
      { text: "Advanced analytics", included: false },
      { text: "Family sharing (5 members)", included: false },
    ],
  },
  {
    id: "yearly",
    name: "Pro Yearly",
    price: 1499,
    period: "/year",
    description: "Best value — save ₹889",
    color: "border-violet-400",
    badge: "Best Value",
    features: [
      { text: "Everything in Pro Monthly", included: true },
      { text: "Advanced analytics", included: true },
      { text: "Family sharing (5 members)", included: true },
      { text: "Unlimited history", included: true },
      { text: "Custom health goals", included: true },
      { text: "Priority support", included: true },
      { text: "Early access to features", included: true },
      { text: "Dedicated health coach", included: true },
    ],
  },
];

const paymentMethods = [
  { id: "gpay", label: "Google Pay", icon: "🟢", color: "border-green-300 bg-green-50 hover:bg-green-100" },
  { id: "paytm", label: "Paytm", icon: "🔵", color: "border-blue-300 bg-blue-50 hover:bg-blue-100" },
  { id: "phonepe", label: "PhonePe", icon: "🟣", color: "border-violet-300 bg-violet-50 hover:bg-violet-100" },
];

// Fake QR placeholder (real app would generate dynamic QR)
const QR_PLACEHOLDER = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=healthsync@okaxis&pn=HealthSync&am=";

export default function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("gpay");
  const [showModal, setShowModal] = useState(false);
  const [paid, setPaid] = useState(false);
  const [currentPlan] = useState("free");

  const plan = plans.find((p) => p.id === selectedPlan);

  const handleUpgrade = (planId) => {
    if (planId === "free") return;
    setSelectedPlan(planId);
    setShowModal(true);
    setPaid(false);
  };

  const handleConfirmPayment = () => {
    setPaid(true);
    setTimeout(() => {
      setShowModal(false);
      setPaid(false);
    }, 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-amber-100 to-yellow-100 border border-amber-200 rounded-full text-amber-700 text-sm font-medium mb-4">
          <Crown className="w-4 h-4" /> Upgrade to Premium
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Choose Your Plan</h1>
        <p className="text-gray-500 text-sm mt-2">Unlock the full power of HealthSync+</p>
      </div>

      {/* Current plan banner */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl px-6 py-4 flex items-center gap-3">
        <Shield className="w-5 h-5 text-green-600 flex-shrink-0" />
        <div>
          <span className="text-sm font-medium text-gray-800">Current plan: </span>
          <span className="text-sm text-green-700 font-semibold capitalize">{currentPlan}</span>
          <span className="text-sm text-gray-500 ml-2">— Upgrade anytime, cancel anytime.</span>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`relative bg-white rounded-2xl border-2 ${p.color} p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col
              ${p.id === "yearly" ? "ring-2 ring-violet-200" : ""}
            `}
          >
            {p.badge && (
              <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold text-white shadow
                ${p.id === "monthly" ? "bg-gradient-to-r from-green-500 to-emerald-500" : "bg-gradient-to-r from-violet-500 to-purple-500"}`}>
                {p.badge}
              </div>
            )}

            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                {p.id !== "free" && <Crown className={`w-4 h-4 ${p.id === "yearly" ? "text-violet-500" : "text-green-500"}`} />}
                <h3 className="text-base font-bold text-gray-900">{p.name}</h3>
              </div>
              <div className="flex items-end gap-1 mt-2">
                <span className="text-3xl font-bold text-gray-900">
                  {p.price === 0 ? "Free" : `₹${p.price}`}
                </span>
                {p.period && <span className="text-gray-400 text-sm mb-1">{p.period}</span>}
              </div>
              <p className="text-xs text-gray-500 mt-1">{p.description}</p>
            </div>

            <ul className="space-y-2.5 flex-1 mb-6">
              {p.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm">
                  {f.included
                    ? <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    : <X className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                  <span className={f.included ? "text-gray-700" : "text-gray-400"}>{f.text}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleUpgrade(p.id)}
              disabled={p.id === "free" || p.id === currentPlan}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all
                ${p.id === "free" || p.id === currentPlan
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : p.id === "yearly"
                    ? "bg-gradient-to-r from-violet-500 to-purple-500 text-white hover:shadow-lg hover:shadow-violet-200 hover:scale-[1.02]"
                    : "bg-gradient-to-r from-green-500 to-blue-500 text-white hover:shadow-lg hover:shadow-green-200 hover:scale-[1.02]"
                }`}
            >
              {p.id === "free" ? "Current Plan" : p.id === currentPlan ? "Active" : "Upgrade Now"}
            </button>
          </div>
        ))}
      </div>

      {/* Features highlight */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" /> What you unlock with Pro
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: BarChart3, label: "Advanced Analytics", desc: "Deep health insights", color: "text-blue-500", bg: "bg-blue-50" },
            { icon: Zap, label: "AI Insights", desc: "Personalized tips", color: "text-amber-500", bg: "bg-amber-50" },
            { icon: Download, label: "Export Reports", desc: "PDF & CSV export", color: "text-green-500", bg: "bg-green-50" },
            { icon: Bell, label: "Smart Reminders", desc: "Never miss a log", color: "text-violet-500", bg: "bg-violet-50" },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center mb-2`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className="text-sm font-medium text-gray-800">{item.label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      {showModal && plan && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            {paid ? (
              <div className="flex flex-col items-center text-center py-6 gap-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Payment Successful! 🎉</h3>
                <p className="text-gray-500 text-sm">Welcome to HealthSync+ Pro. Your account has been upgraded.</p>
              </div>
            ) : (
              <>
                {/* Modal Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Complete Payment</h3>
                    <p className="text-sm text-gray-500">{plan.name} — ₹{plan.price}{plan.period}</p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Payment Method */}
                <div className="mb-5">
                  <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Smartphone className="w-4 h-4" /> Choose Payment Method
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {paymentMethods.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPaymentMethod(m.id)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-sm font-medium
                          ${paymentMethod === m.id ? m.color + " border-opacity-100 scale-[1.03] shadow-sm" : "border-gray-200 bg-gray-50 hover:bg-gray-100"}`}
                      >
                        <span className="text-xl">{m.icon}</span>
                        <span className="text-xs text-gray-700">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center bg-gray-50 rounded-2xl p-5 mb-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-700">
                    <QrCode className="w-4 h-4" />
                    Scan QR to pay ₹{plan.price}
                  </div>
                  <img
                    src={`${QR_PLACEHOLDER}${plan.price}&cu=INR`}
                    alt="Payment QR Code"
                    className="w-44 h-44 rounded-xl border-4 border-white shadow-md"
                  />
                  <p className="text-xs text-gray-500 mt-3 text-center">
                    Open <span className="font-semibold text-gray-700">
                      {paymentMethods.find(m => m.id === paymentMethod)?.label ?? ""}
                    </span> → Scan QR → Pay ₹{plan.price}
                  </p>
                  <div className="mt-2 px-3 py-1.5 bg-white rounded-lg border border-gray-200 text-xs text-gray-600 font-mono">
                    UPI: healthsync@okaxis
                  </div>
                </div>

                {/* Confirm Button */}
                <button
                  onClick={handleConfirmPayment}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-green-200 hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  I've Completed the Payment
                </button>
                <p className="text-center text-xs text-gray-400 mt-3">
                  🔒 Secure UPI payment · No card details required
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
