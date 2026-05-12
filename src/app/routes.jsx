import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddHealth from "./pages/AddHealth";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Pricing from "./pages/Pricing";
import Notifications from "./pages/Notifications";
import Goals from "./pages/Goals";
import Achievements from "./pages/Achievements";
import BMICalculator from "./pages/BMICalculator";
import WaterReminder from "./pages/WaterReminder";

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  { path: "/register", Component: Register },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "add", Component: AddHealth },
      { path: "history", Component: History },
      { path: "profile", Component: Profile },
      { path: "pricing", Component: Pricing },
      { path: "notifications", Component: Notifications },
      { path: "goals", Component: Goals },
      { path: "bmi", Component: BMICalculator },
      { path: "achievements", Component: Achievements },
      { path: "water", Component: WaterReminder },
    ],
  },
]);
