// app.js — Express configuration (updated with all routes).
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dayRoutes from "./routes/dayRoutes.js";
import dsaRoutes from "./routes/dsaRoutes.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import plannerRoutes from "./routes/plannerRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/days", dayRoutes);
app.use("/api/dsa", dsaRoutes);
app.use("/api/challenge", challengeRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/planner", plannerRoutes);
app.use("/api/ai", aiRoutes);
app.get("/api/leaderboard", (req,res)=> res.redirect(307, `/api/users/community?${new URLSearchParams(req.query).toString()}`));
app.get("/api/performance", (req,res)=> res.redirect(307, "/api/users/performance"));

app.use(notFound);
app.use(errorHandler);

export default app;
