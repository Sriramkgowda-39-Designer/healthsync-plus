import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import protectedRoutes from "./routes/protectedRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import goalsRoutes from "./routes/goalsRoutes.js";
import waterRoutes from "./routes/waterRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import achievementsRoutes from "./routes/achievementsRoutes.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/water", waterRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/achievements", achievementsRoutes);

// 🔥 START SERVER ONLY AFTER DB CONNECTS
const startServer = async () => {
  try {
    await connectDB();

    app.listen(5000, () => {
      console.log("Server running on port 5000 🚀");
    });

  } catch (err) {
    console.error("Failed to connect DB:", err);
  }
};

startServer();

// test routes
app.get("/", (req, res) => {
  res.send("API running...");
});

app.get("/test", (req, res) => {
  res.json({ message: "Backend working properly 🚀" });
});