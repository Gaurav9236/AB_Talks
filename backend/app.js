// app.js — Express configuration (updated with all routes and static fallback).
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder first, then process.cwd()
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config();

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

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map(o => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (mobile apps, curl, same-origin)
      if (!origin) return cb(null, true);
      const isDev = process.env.NODE_ENV !== "production";
      const isLocalOrigin =
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:") ||
        origin === "http://localhost" ||
        origin === "http://127.0.0.1";
      if (
        allowedOrigins.includes(origin) ||
        allowedOrigins.includes("*") ||
        (isDev && isLocalOrigin)
      ) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true, timestamp: Date.now() }));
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

// Serve frontend dist only in production (dev uses Vite on :5173 as source of truth)
const distPath = path.resolve(__dirname, "../frontend/dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
