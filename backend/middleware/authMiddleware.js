// middleware/authMiddleware.js — FREE MODE: mock user Day 1 start, with in-memory streak storage
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { inMemoryUsers } from "../controllers/authController.js";

// In-memory mock storage for FREE MODE (no DB needed)
export const mockSubmissions = []; // { userId, day, githubUrl, linkedinUrl }
export const mockDsaProgress = []; // { userId, questionDay, trackId, completed, code, language }

export const MOCK_USER = {
  _id: "000000000000000000000001",
  name: "Ananya Sharma",
  handle: "ananya.builds",
  email: "ananya@demo.dev",
  college: "VIT Vellore",
  bio: "Building daily 🚀 — Web Development enthusiast.",
  trackId: "webdev",
  trackIds: ["webdev", "dsa"],
  activeTrackId: "webdev",
  githubUrl: "https://github.com/ananya.builds",
  linkedinUrl: "https://linkedin.com/in/ananya-builds",
  avatarUrl: "",
  startedAt: new Date(), // Day 1 today
  ratingAvg: 4.6,
  ratingCount: 23,
  reminderEnabled: false,
  reminderTime: "21:00",
  createdAt: new Date(),
  isMock: true,
};

export async function protect(req, res, next) {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (token) {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        return res.status(500).json({ error: "Server auth misconfigured (JWT_SECRET missing)." });
      }
      try {
        const decoded = jwt.verify(token, secret);
        if (mongoose.connection.readyState === 1) {
          const user = await User.findById(decoded.id).select("-password");
          if (user) {
            req.user = user;
            return next();
          }
        }
        if (process.env.USE_MOCK_DB === "true") {
          const memUser = inMemoryUsers.get(decoded.id);
          if (memUser) {
            req.user = memUser;
            return next();
          }
        }
      } catch {}
    }
  } catch {}

  if (process.env.USE_MOCK_DB === "true") {
    req.user = { ...MOCK_USER, _id: MOCK_USER._id, startedAt: MOCK_USER.startedAt };
    return next();
  }

  return res.status(401).json({ error: "Not authorized. Please log in." });
}

export async function optionalProtect(req, res, next) {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (mongoose.connection.readyState === 1) {
          const user = await User.findById(decoded.id).select("-password");
          if (user) {
            req.user = user;
            return next();
          }
        }
        if (process.env.USE_MOCK_DB === "true") {
          const memUser = inMemoryUsers.get(decoded.id);
          if (memUser) {
            req.user = memUser;
            return next();
          }
        }
      } catch {}
    }
  } catch {}
  req.user = null;
  next();
}
