// middleware/authMiddleware.js — FREE MODE: mock user Day 1 start, with in-memory streak storage
import jwt from "jsonwebtoken";
import User from "../models/User.js";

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
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");
        if (user) {
          req.user = user;
          return next();
        }
      } catch {}
    }
  } catch {}
  // FREE MODE fallback — Day 1 start
  req.user = { ...MOCK_USER, _id: MOCK_USER._id, startedAt: MOCK_USER.startedAt };
  next();
}

export async function optionalProtect(req, res, next) {
  return protect(req, res, next);
}
