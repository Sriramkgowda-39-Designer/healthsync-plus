import { useState, useEffect, useRef } from "react";
import { User, Mail, Phone, Calendar, Ruler, Weight, Target, Save, Edit2, Camera } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "../api";

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [profile, setProfile] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: "",
    dateOfBirth: "",
    height: "",
    weight: "",
    targetWeight: "",
    targetSteps: "10000",
    targetWater: "2.5",
    targetSleep: "8",
    avatar: "",
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    apiFetch("/api/profile/")
      .then((res) => res?.json())
      .then((data) => {
        if (data && data.user_id) {
          setProfile((prev) => ({
            ...prev,
            phone: data.phone || "",
            dateOfBirth: data.date_of_birth || "",
            height: data.height || "",
            weight: data.weight || "",
            targetWeight: data.target_weight || "",
            targetSteps: data.target_steps || "10000",
            targetWater: data.target_water || "2.5",
            targetSleep: data.target_sleep || "8",
            avatar: data.avatar || "",
          }));
        }
      });
  }, []);

  const handleSave = async () => {
    try {
      const res = await apiFetch("/api/profile/", {
        method: "POST",
        body: JSON.stringify({
          phone: profile.phone,
          date_of_birth: profile.dateOfBirth,
          height: profile.height,
          weight: profile.weight,
          target_weight: profile.targetWeight,
          target_steps: profile.targetSteps,
          target_water: profile.targetWater,
          target_sleep: profile.targetSleep,
          avatar: profile.avatar,
        }),
      });
      if (res?.ok) {
        setIsEditing(false);
        toast.success("Profile updated successfully!");
      } else {
        const err = await res?.json();
        console.error("Save error:", err);
        toast.error("Failed to save: " + (err?.error || "Unknown error"));
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to save profile.");
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // compress image to max 200px and convert to base64
    const canvas = document.createElement("canvas");
    const img = new Image();
    img.onload = () => {
      const max = 200;
      const ratio = Math.min(max / img.width, max / img.height);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL("image/jpeg", 0.7);
      setProfile((prev) => ({ ...prev, avatar: compressed }));
    };
    img.src = URL.createObjectURL(file);
  };

  const age = (() => {
    if (!profile.dateOfBirth) return "—";
    const dob = new Date(profile.dateOfBirth);
    const today = new Date();
    let a = today.getFullYear() - dob.getFullYear();
    const notYet = today.getMonth() < dob.getMonth() ||
      (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
    if (notYet) a--;
    return a;
  })();
  const bmi = (Number(profile.weight) / Math.pow(Number(profile.height) / 100, 2)).toFixed(1);

  const inputClass = (focus) =>
    `w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${focus} focus:border-transparent focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all`;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage your personal information and health goals</p>
        </div>
        <button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm
            ${isEditing
              ? "bg-gradient-to-r from-green-500 to-blue-500 text-white hover:shadow-lg hover:shadow-green-200"
              : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            }`}
        >
          {isEditing ? <><Save className="w-4 h-4" /> Save Changes</> : <><Edit2 className="w-4 h-4" /> Edit Profile</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="relative w-24 h-24 mx-auto mb-4">
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-24 h-24 rounded-full object-cover shadow-lg" />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-br from-violet-400 to-pink-400 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-violet-200">
                {profile.name ? profile.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?"}
              </div>
            )}
            {isEditing && (
              <button onClick={() => fileInputRef.current.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center shadow-md transition-all">
                <Camera className="w-4 h-4 text-white" />
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">{profile.name}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{profile.email}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 w-full">
            <div className="bg-blue-50 rounded-xl p-3">
              <div className="text-xl font-bold text-blue-600">{age}</div>
              <div className="text-xs text-gray-500 mt-0.5">years old</div>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3">
              <div className="text-xl font-bold text-emerald-600">{bmi}</div>
              <div className="text-xs text-gray-500 mt-0.5">BMI</div>
            </div>
          </div>
        </div>

        {/* Forms */}
        <div className="lg:col-span-2 space-y-4">
          {/* Personal Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
              <User className="w-5 h-5 text-violet-500" /> Personal Information
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <input type="text" value={profile.name} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={inputClass("focus:ring-violet-400")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email
                </label>
                <input type="email" value={profile.email} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className={inputClass("focus:ring-violet-400")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Phone
                </label>
                <input type="tel" value={profile.phone} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className={inputClass("focus:ring-violet-400")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Date of Birth
                </label>
                <input type="date" value={profile.dateOfBirth} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                  className={inputClass("focus:ring-violet-400")} />
              </div>
            </div>
          </div>

          {/* Body Metrics */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
              <Ruler className="w-5 h-5 text-blue-500" /> Body Metrics
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Height (cm)</label>
                <input type="number" value={profile.height} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, height: e.target.value })}
                  className={inputClass("focus:ring-blue-400")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Weight className="w-3.5 h-3.5" /> Weight (kg)
                </label>
                <input type="number" value={profile.weight} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, weight: e.target.value })}
                  className={inputClass("focus:ring-blue-400")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" /> Target (kg)
                </label>
                <input type="number" value={profile.targetWeight} disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, targetWeight: e.target.value })}
                  className={inputClass("focus:ring-blue-400")} />
              </div>
            </div>
          </div>

          {/* Health Goals */}
          <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6 shadow-sm border border-green-100">
            <h3 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" /> Daily Health Goals
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: "Steps Target", key: "targetSteps", unit: "steps", focus: "focus:ring-emerald-400" },
                { label: "Water Target", key: "targetWater", unit: "L", focus: "focus:ring-blue-400", step: "0.1" },
                { label: "Sleep Target", key: "targetSleep", unit: "hrs", focus: "focus:ring-violet-400", step: "0.5" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      step={field.step}
                      value={profile[field.key]}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                      className={`w-full px-4 py-3 bg-white/80 border border-green-200 rounded-xl text-sm focus:outline-none focus:ring-2 ${field.focus} focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all pr-12`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">{field.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 bg-white/70 rounded-xl p-3 text-xs text-gray-500">
              💡 Set realistic goals based on your lifestyle. Adjust them as you progress!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
