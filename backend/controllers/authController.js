// controllers/authController.js — multi-domain support — FREE MODE with Day 1 start
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { mockSubmissions, MOCK_USER } from "../middleware/authMiddleware.js";

// In-memory fallback user store when MongoDB is not connected
export const inMemoryUsers = new Map();

const TRACKS = ["webdev","dsa","ai","mobile"];
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function slugifyHandle(name, email) {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "") || email.split("@")[0].toLowerCase();
  return base.slice(0, 24);
}
function currentDayFor(startedAt){
  const ms=Date.now()-new Date(startedAt).getTime();
  return Math.min(Math.max(Math.floor(ms/86400000)+1,1),60);
}
function computeStreaks(subDays, currentDay){
  let longest=0, run=0;
  for(let d=1; d<=currentDay; d++){ if(subDays.has(d)){run++; longest=Math.max(longest,run);} else run=0; }
  let current=0;
  const start=subDays.has(currentDay)?currentDay:currentDay-1;
  for(let d=start; d>=1; d--){ if(subDays.has(d)) current++; else break; }
  return {longest, current};
}

// POST /api/auth/register
export async function register(req, res) {
  let { name = "", email = "", password = "", trackId = "webdev", trackIds, college = "" } = req.body;
  name = name.trim(); email = email.trim().toLowerCase();
  if (name.length < 2) return res.status(422).json({ error: "Please enter your name." });
  if (!emailOk(email)) return res.status(422).json({ error: "Enter a valid email." });
  if (password.length < 6) return res.status(422).json({ error: "Password must be 6+ characters." });

  let selected = [];
  if (Array.isArray(trackIds) && trackIds.length) selected = trackIds;
  else if (Array.isArray(trackId) && trackId.length) selected = trackId;
  else if (typeof trackId === "string" && trackId) selected = [trackId];
  else selected = ["webdev"];
  selected = [...new Set(selected.filter(id => TRACKS.includes(id)))];
  if (!selected.length) selected = ["webdev"];
  const primary = selected[0];
  const activeTrackId = primary;

  let user = null;
  const isDbConnected = mongoose.connection.readyState === 1;

  if (isDbConnected) {
    try {
      if (await User.findOne({ email }))
        return res.status(409).json({ error: "An account with this email already exists." });

      let handle = slugifyHandle(name, email);
      if (await User.findOne({ handle })) handle = `${handle}.${Math.floor(Math.random() * 900 + 100)}`;

      user = await User.create({ name, email, password, handle, trackId: primary, trackIds: selected, activeTrackId, college });
    } catch (err) {
      console.warn("MongoDB register error, using in-memory store:", err.message);
    }
  }

  if (!user) {
    for (const u of inMemoryUsers.values()) {
      if (u.email === email) return res.status(409).json({ error: "An account with this email already exists." });
    }
    let handle = slugifyHandle(name, email);
    for (const u of inMemoryUsers.values()) {
      if (u.handle === handle) handle = `${handle}.${Math.floor(Math.random() * 900 + 100)}`;
    }
    const id = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    user = {
      _id: id,
      id,
      name,
      email,
      password: hashedPassword,
      handle,
      college,
      bio: "",
      trackId: primary,
      trackIds: selected,
      activeTrackId,
      githubUrl: "",
      linkedinUrl: "",
      avatarUrl: "",
      startedAt: new Date(),
      ratingAvg: 5.0,
      ratingCount: 1,
      reminderEnabled: false,
      reminderTime: "21:00",
      isInMemory: true,
      matchPassword: async function(entered) {
        return bcrypt.compare(entered, this.password);
      }
    };
    inMemoryUsers.set(id, user);
  }

  generateToken(res, user._id);
  res.status(201).json({ ok: true, id: user._id, handle: user.handle });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email = "", password = "" } = req.body;
  const cleanEmail = email.trim().toLowerCase();

  let user = null;
  const isDbConnected = mongoose.connection.readyState === 1;

  if (isDbConnected) {
    try {
      user = await User.findOne({ email: cleanEmail });
    } catch (err) {
      console.warn("MongoDB login error, checking in-memory store:", err.message);
    }
  }

  if (!user) {
    for (const u of inMemoryUsers.values()) {
      if (u.email === cleanEmail) {
        user = u;
        break;
      }
    }
  }

  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ error: "Incorrect email or password." });

  generateToken(res, user._id);
  res.json({ ok: true, handle: user.handle });
}

// POST /api/auth/logout
export async function logout(req, res) {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
  });
  res.json({ ok: true });
}

// GET /api/auth/me — returns current user (works with DB, in-memory, or Free Mode mock)
export async function me(req, res) {
  const user = req.user;
  const TRACK_META = {
    webdev: { id:"webdev", name:"Web Development", emoji:"🌐", color:"#f59e0b" },
    dsa: { id:"dsa", name:"DSA & Problem Solving", emoji:"🧩", color:"#d946ef" },
    ai: { id:"ai", name:"AI & Machine Learning", emoji:"🤖", color:"#84cc16" },
    mobile: { id:"mobile", name:"Mobile Development", emoji:"📱", color:"#0ea5e9" },
  };

  if (user?.isMock) {
    const subDays = new Set(mockSubmissions.map(s=>s.day));
    const currentDay = currentDayFor(MOCK_USER.startedAt); // 1
    const {longest, current} = computeStreaks(subDays, currentDay);
    const completed = mockSubmissions.length;
    const track = TRACK_META[MOCK_USER.activeTrackId] || TRACK_META.webdev;
    return res.json({
      user: {
        id: MOCK_USER._id, name: MOCK_USER.name, handle: MOCK_USER.handle, email: MOCK_USER.email,
        college: MOCK_USER.college, bio: MOCK_USER.bio,
        trackId: MOCK_USER.trackId, trackIds: MOCK_USER.trackIds, activeTrackId: MOCK_USER.activeTrackId,
        track, tracks: MOCK_USER.trackIds.map(id=>TRACK_META[id]).filter(Boolean),
        githubUrl: MOCK_USER.githubUrl, linkedinUrl: MOCK_USER.linkedinUrl,
        avatarUrl: MOCK_USER.avatarUrl || "",
        startedAt: MOCK_USER.startedAt,
        currentDay, completed, currentStreak: current, longestStreak: longest,
        percent: Math.round(completed/60*100),
        ratingAvg: MOCK_USER.ratingAvg, ratingCount: MOCK_USER.ratingCount,
        reminderEnabled: MOCK_USER.reminderEnabled, reminderTime: MOCK_USER.reminderTime,
        missedDays: [], missedCount: 0
      }
    });
  }

  // in-memory user
  if (user?.isInMemory) {
    const userSubs = mockSubmissions.filter(s => String(s.userId) === String(user._id));
    const subDays = new Set(userSubs.map(s => s.day));
    const currentDay = currentDayFor(user.startedAt);
    const {longest, current} = computeStreaks(subDays, currentDay);
    const track = TRACK_META[user.activeTrackId || user.trackId] || TRACK_META.webdev;
    return res.json({
      user: {
        id: user._id, name: user.name, handle: user.handle, email: user.email,
        college: user.college, bio: user.bio,
        trackId: user.trackId, trackIds: user.trackIds, activeTrackId: user.activeTrackId,
        track, tracks: (user.trackIds || [user.trackId]).map(id=>TRACK_META[id]).filter(Boolean),
        githubUrl: user.githubUrl || "", linkedinUrl: user.linkedinUrl || "",
        avatarUrl: user.avatarUrl || "",
        startedAt: user.startedAt,
        currentDay, completed: userSubs.length, currentStreak: current, longestStreak: longest,
        percent: Math.round(userSubs.length / 60 * 100),
        ratingAvg: user.ratingAvg || 5.0, ratingCount: user.ratingCount || 1,
        reminderEnabled: user.reminderEnabled || false, reminderTime: user.reminderTime || "21:00",
        missedDays: [], missedCount: 0
      }
    });
  }

  // real DB user
  if (!user.trackIds || !user.trackIds.length) {
    user.trackIds = [user.trackId || "webdev"];
    user.activeTrackId = user.activeTrackId || user.trackId || "webdev";
    if (typeof user.save === "function") {
      try { await user.save(); } catch {}
    }
  }

  let subs = [];
  try {
    const Submission = (await import("../models/Submission.js")).default;
    subs = await Submission.find({ user: user._id });
  } catch {}

  const subDays = new Set(subs.map(s => s.day));
  const currentDay = currentDayFor(user.startedAt);
  let longest = 0, run = 0;
  for (let d = 1; d <= currentDay; d++) { if (subDays.has(d)) { run++; longest = Math.max(longest, run); } else run = 0; }
  let current = 0;
  const start = subDays.has(currentDay) ? currentDay : currentDay - 1;
  for (let d = start; d >= 1; d--) { if (subDays.has(d)) current++; else break; }
  const track = TRACK_META[user.activeTrackId] || TRACK_META[user.trackId] || TRACK_META.webdev;

  res.json({
    user: {
      id: user._id, name: user.name, handle: user.handle, email: user.email,
      college: user.college, bio: user.bio,
      trackId: user.trackId, trackIds: user.trackIds, activeTrackId: user.activeTrackId,
      track, tracks: user.trackIds.map(id=>TRACK_META[id]).filter(Boolean),
      githubUrl: user.githubUrl, linkedinUrl: user.linkedinUrl,
      avatarUrl: user.avatarUrl || "",
      startedAt: user.startedAt,
      currentDay, completed: subs.length, currentStreak: current, longestStreak: longest,
      percent: Math.round(subs.length / 60 * 100),
      ratingAvg: user.ratingAvg||0, ratingCount: user.ratingCount||0,
      reminderEnabled: user.reminderEnabled||false, reminderTime: user.reminderTime||"21:00",
      missedDays: [], missedCount: 0
    }
  });
}
