// controllers/authController.js — real MongoDB + JWT cookie auth.
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import { generateToken } from "../utils/generateToken.js";

const TRACKS = ["webdev", "dsa", "ai", "mobile"];
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

function slugifyHandle(name, email) {
  const base =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.|\.$/g, "") || email.split("@")[0].toLowerCase();
  return base.slice(0, 24);
}

function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  return Math.min(Math.max(Math.floor(ms / 86400000) + 1, 1), 60);
}

function computeStreaks(subDays, currentDay) {
  let longest = 0;
  let run = 0;
  for (let d = 1; d <= currentDay; d++) {
    if (subDays.has(d)) {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  let current = 0;
  const start = subDays.has(currentDay) ? currentDay : currentDay - 1;
  for (let d = start; d >= 1; d--) {
    if (subDays.has(d)) current++;
    else break;
  }
  return { longest, current };
}

// POST /api/auth/register
export async function register(req, res) {
  let { name = "", email = "", password = "", trackId = "webdev", trackIds, college = "" } = req.body;
  name = name.trim();
  email = email.trim().toLowerCase();
  if (name.length < 2) return res.status(422).json({ error: "Please enter your name." });
  if (!emailOk(email)) return res.status(422).json({ error: "Enter a valid email." });
  if (password.length < 6) return res.status(422).json({ error: "Password must be 6+ characters." });

  let selected = [];
  if (Array.isArray(trackIds) && trackIds.length) selected = trackIds;
  else if (Array.isArray(trackId) && trackId.length) selected = trackId;
  else if (typeof trackId === "string" && trackId) selected = [trackId];
  else selected = ["webdev"];
  selected = [...new Set(selected.filter((id) => TRACKS.includes(id)))];
  if (!selected.length) selected = ["webdev"];
  const primary = selected[0];

  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  let handle = slugifyHandle(name, email);
  if (await User.findOne({ handle })) {
    handle = `${handle}.${Math.floor(Math.random() * 900 + 100)}`;
  }

  const user = await User.create({
    name,
    email,
    password,
    handle,
    trackId: primary,
    trackIds: selected,
    activeTrackId: primary,
    college: college.trim(),
  });

  generateToken(res, user._id);
  return res.status(201).json({ ok: true, id: user._id, handle: user.handle });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email = "", password = "" } = req.body;
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return res.status(422).json({ error: "Email and password are required." });
  }

  const user = await User.findOne({ email: cleanEmail });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }

  generateToken(res, user._id);
  return res.json({ ok: true, handle: user.handle });
}

// POST /api/auth/logout
export async function logout(req, res) {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
  });
  return res.json({ ok: true });
}

// GET /api/auth/me
export async function me(req, res) {
  const user = req.user;
  const TRACK_META = {
    webdev: { id: "webdev", name: "Web Development", emoji: "🌐", color: "#f59e0b" },
    dsa: { id: "dsa", name: "DSA & Problem Solving", emoji: "🧩", color: "#d946ef" },
    ai: { id: "ai", name: "AI & Machine Learning", emoji: "🤖", color: "#84cc16" },
    mobile: { id: "mobile", name: "Mobile Development", emoji: "📱", color: "#0ea5e9" },
  };

  if (!user.trackIds || !user.trackIds.length) {
    user.trackIds = [user.trackId || "webdev"];
    user.activeTrackId = user.activeTrackId || user.trackId || "webdev";
    await user.save();
  }

  const subs = await Submission.find({ user: user._id });
  const subDays = new Set(subs.map((s) => s.day));
  const currentDay = currentDayFor(user.startedAt);
  const { longest, current } = computeStreaks(subDays, currentDay);
  const track = TRACK_META[user.activeTrackId] || TRACK_META[user.trackId] || TRACK_META.webdev;

  return res.json({
    user: {
      id: user._id,
      name: user.name,
      handle: user.handle,
      email: user.email,
      college: user.college,
      bio: user.bio,
      trackId: user.trackId,
      trackIds: user.trackIds,
      activeTrackId: user.activeTrackId,
      track,
      tracks: user.trackIds.map((id) => TRACK_META[id]).filter(Boolean),
      githubUrl: user.githubUrl,
      linkedinUrl: user.linkedinUrl,
      avatarUrl: user.avatarUrl || "",
      startedAt: user.startedAt,
      currentDay,
      completed: subs.length,
      currentStreak: current,
      longestStreak: longest,
      percent: Math.round((subs.length / 60) * 100),
      ratingAvg: user.ratingAvg || 0,
      ratingCount: user.ratingCount || 0,
      reminderEnabled: user.reminderEnabled || false,
      reminderTime: user.reminderTime || "21:00",
      missedDays: [],
      missedCount: 0,
    },
  });
}
