import { useState } from "react";
import { Calculator, Info } from "lucide-react";

const bmiCategories = [
  { range: "< 18.5", label: "Underweight", color: "text-blue-600", bg: "bg-blue-50", bar: "bg-blue-400" },
  { range: "18.5 – 24.9", label: "Normal", color: "text-green-600", bg: "bg-green-50", bar: "bg-green-400" },
  { range: "25 – 29.9", label: "Overweight", color: "text-amber-600", bg: "bg-amber-50", bar: "bg-amber-400" },
  { range: "≥ 30", label: "Obese", color: "text-red-600", bg: "bg-red-50", bar: "bg-red-400" },
];

function getBMICategory(bmi) {
  if (bmi < 18.5) return bmiCategories[0];
  if (bmi < 25) return bmiCategories[1];
  if (bmi < 30) return bmiCategories[2];
  return bmiCategories[3];
}

function getBMIPosition(bmi) {
  return Math.min(Math.max(((bmi - 10) / 30) * 100, 0), 100);
}

export default function BMICalculator() {
  const [unit, setUnit] = useState("metric");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [bmi, setBmi] = useState(null);

  const calculate = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!h || !w) return;
    let result;
    if (unit === "metric") {
      result = w / Math.pow(h / 100, 2);
    } else {
      result = (703 * w) / Math.pow(h, 2);
    }
    setBmi(parseFloat(result.toFixed(1)));
  };

  const category = bmi ? getBMICategory(bmi) : null;

  // Ideal weight range (metric)
  const idealMin = height ? (18.5 * Math.pow(parseFloat(height) / 100, 2)).toFixed(1) : null;
  const idealMax = height ? (24.9 * Math.pow(parseFloat(height) / 100, 2)).toFixed(1) : null;

  // Daily calorie estimate (Harris-Benedict)
  const calories = bmi && age && weight && height ? (() => {
    const w = parseFloat(weight), h = parseFloat(height), a = parseFloat(age);
    const bmr = gender === "male"
      ? 88.36 + 13.4 * w + 4.8 * h - 5.7 * a
      : 447.6 + 9.2 * w + 3.1 * h - 4.3 * a;
    return Math.round(bmr * 1.55);
  })() : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Calculator className="w-6 h-6 text-green-500" /> BMI & Health Calculator
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Calculate your Body Mass Index and daily calorie needs</p>
      </div>

      {/* Unit Toggle */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {["metric", "imperial"].map((u) => (
          <button key={u} onClick={() => { setUnit(u); setBmi(null); setHeight(""); setWeight(""); }}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize
              ${unit === u ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {u} {u === "metric" ? "(kg/cm)" : "(lbs/in)"}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Height ({unit === "metric" ? "cm" : "inches"})
            </label>
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder={unit === "metric" ? "175" : "69"}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Weight ({unit === "metric" ? "kg" : "lbs"})
            </label>
            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder={unit === "metric" ? "70" : "154"}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="25"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
        <button onClick={calculate}
          className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-green-200 hover:scale-[1.01] transition-all">
          Calculate BMI
        </button>
      </div>

      {/* Result */}
      {bmi && category && (
        <div className={`bg-white rounded-2xl p-6 border-2 ${category.bg.replace("bg-", "border-").replace("50", "200")} shadow-sm space-y-5`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-4xl font-bold text-gray-900">{bmi}</div>
              <div className={`text-sm font-semibold mt-1 ${category.color}`}>{category.label}</div>
            </div>
            <div className={`px-4 py-2 ${category.bg} ${category.color} rounded-xl text-sm font-semibold`}>
              {category.range}
            </div>
          </div>

          {/* BMI Scale */}
          <div>
            <div className="h-3 rounded-full overflow-hidden flex mb-1">
              <div className="flex-1 bg-blue-300" />
              <div className="flex-1 bg-green-400" />
              <div className="flex-1 bg-amber-400" />
              <div className="flex-1 bg-red-400" />
            </div>
            <div className="relative h-4">
              <div className="absolute w-3 h-3 bg-gray-800 rounded-full -top-0.5 transition-all duration-500"
                style={{ left: `calc(${getBMIPosition(bmi)}% - 6px)` }} />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>10</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
            </div>
          </div>

          {/* Extra stats */}
          <div className="grid grid-cols-2 gap-3">
            {idealMin && idealMax && (
              <div className="bg-green-50 rounded-xl p-3">
                <div className="text-xs text-gray-500 mb-0.5">Ideal Weight Range</div>
                <div className="text-sm font-bold text-green-700">{idealMin} – {idealMax} kg</div>
              </div>
            )}
            {calories && (
              <div className="bg-amber-50 rounded-xl p-3">
                <div className="text-xs text-gray-500 mb-0.5">Daily Calories (moderate)</div>
                <div className="text-sm font-bold text-amber-700">{calories} kcal</div>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            BMI is a general indicator. Consult a healthcare professional for personalized advice.
          </div>
        </div>
      )}

      {/* BMI Table */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">BMI Categories</h3>
        <div className="space-y-2">
          {bmiCategories.map((c, i) => (
            <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${category?.label === c.label ? c.bg : "bg-gray-50"}`}>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${c.bar}`} />
                <span className={`text-sm font-medium ${category?.label === c.label ? c.color : "text-gray-700"}`}>{c.label}</span>
              </div>
              <span className="text-xs text-gray-500">{c.range}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
