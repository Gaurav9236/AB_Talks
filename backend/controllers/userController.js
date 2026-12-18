import User from "../models/User.js";
import Submission from "../models/Submission.js";
import Rating from "../models/Rating.js";
import { getTasksForTrack } from "../utils/trackTasks.js";

const TRACKS = [
  { id: "webdev", name: "Web Development", emoji: "🌐", color: "#f59e0b" },
  { id: "ai", name: "AI & ML", emoji: "🤖", color: "#84cc16" },
  { id: "mobile", name: "Mobile", emoji: "📱", color: "#0ea5e9" },
  { id: "dsa", name: "DSA", emoji: "🧩", color: "#d946ef" },
];

function trackOf(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS[0];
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

function getMissedDays(subDays, currentDay) {
  const missed = [];
  for (let d = 1; d < currentDay; d++) {
    if (!subDays.has(d)) missed.push(d);
  }
  return missed;
}

async function buildProfile(user) {
  const subs = await Submission.find({ user: user._id });
  const subDays = new Set(subs.map((s) => s.day));
  const currentDay = currentDayFor(user.startedAt || Date.now());
  const { longest, current } = computeStreaks(subDays, currentDay);
  const missedDays = getMissedDays(subDays, currentDay);
  if (!user.trackIds || !user.trackIds.length) {
    user.trackIds = [user.trackId || "webdev"];
    user.activeTrackId = user.activeTrackId || user.trackId || "webdev";
  }
  return {
    id: user._id,
    name: user.name,
    handle: user.handle,
    college: user.college,
    bio: user.bio,
    track: trackOf(user.activeTrackId || user.trackId),
    trackId: user.trackId,
    trackIds: user.trackIds,
    activeTrackId: user.activeTrackId,
    tracks: user.trackIds.map((id) => trackOf(id)),
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    avatarUrl: user.avatarUrl || "",
    startedAt: user.startedAt || new Date(),
    currentDay,
    completed: subs.length,
    currentStreak: current,
    longestStreak: longest,
    percent: Math.round((subs.length / 60) * 100),
    emptyProfile: !user.college && !user.bio,
    ratingAvg: user.ratingAvg || 0,
    ratingCount: user.ratingCount || 0,
    reminderEnabled: user.reminderEnabled || false,
    reminderTime: user.reminderTime || "21:00",
    missedDays,
    missedCount: missedDays.length,
    totalMissed: missedDays.length,
  };
}

async function getPerformance(userId) {
  const user = await User.findById(userId);
  const userStart = user?.startedAt || Date.now();
  const subs = await Submission.find({ user: userId });
  const set = new Set(subs.map((s) => s.day));
  const pts = [];
  let cum = 0;
  for (let d = 1; d <= 60; d++) {
    if (set.has(d)) cum++;
    pts.push({
      day: d,
      cumulative: cum,
      completed: set.has(d),
      missed: d < currentDayFor(userStart) && !set.has(d),
    });
  }
  return pts;
}

export async function updateProfile(req, res) {
  const u = req.user;
  const { name, college, bio, trackId, trackIds, activeTrackId, githubUrl, linkedinUrl } = req.body;
  if (typeof name === "string" && name.trim().length >= 2) u.name = name.trim();
  if (typeof college === "string") u.college = college.trim().slice(0, 80);
  if (typeof bio === "string") u.bio = bio.trim().slice(0, 200);
  if (Array.isArray(trackIds) && trackIds.length) {
    const filtered = [...new Set(trackIds.filter((id) => ["webdev", "dsa", "ai", "mobile"].includes(id)))];
    if (filtered.length) {
      u.trackIds = filtered;
      u.trackId = filtered[0];
      if (!filtered.includes(u.activeTrackId)) u.activeTrackId = filtered[0];
    }
  } else if (typeof trackId === "string" && ["webdev", "dsa", "ai", "mobile"].includes(trackId)) {
    if (!u.trackIds.includes(trackId)) u.trackIds.push(trackId);
    u.trackId = trackId;
  }
  if (typeof activeTrackId === "string" && u.trackIds.includes(activeTrackId)) {
    u.activeTrackId = activeTrackId;
  }
  if (typeof githubUrl === "string") u.githubUrl = githubUrl.trim();
  if (typeof linkedinUrl === "string") u.linkedinUrl = linkedinUrl.trim();
  await u.save();
  const profile = await buildProfile(u);
  res.json({ ok: true, user: profile });
}

export async function setActiveTrack(req, res) {
  const { trackId } = req.body;
  if (!trackId || !["webdev", "dsa", "ai", "mobile"].includes(trackId)) {
    return res.status(400).json({ error: "Invalid track" });
  }
  if (!req.user.trackIds.includes(trackId)) {
    return res.status(400).json({ error: "You haven't selected this track. Add it in profile first." });
  }
  req.user.activeTrackId = trackId;
  req.user.trackId = trackId;
  await req.user.save();
  const profile = await buildProfile(req.user);
  res.json({ ok: true, user: profile });
}

export async function community(req, res) {
  const { track, college, sort = "completed" } = req.query;
  let users = await User.find().sort({ createdAt: -1 });
  if (track) users = users.filter((u) => (u.trackIds || [u.trackId]).includes(track));
  if (college) {
    const c = college.toLowerCase();
    users = users.filter((u) => u.college.toLowerCase().includes(c));
  }
  const profiles = await Promise.all(users.map((u) => buildProfile(u)));
  if (sort === "rating") profiles.sort((a, b) => b.ratingAvg - a.ratingAvg || b.completed - a.completed);
  else if (sort === "streak") profiles.sort((a, b) => b.currentStreak - a.currentStreak || b.completed - a.completed);
  else profiles.sort((a, b) => b.completed - a.completed || b.currentStreak - a.currentStreak);
  const ranked = profiles.map((p, i) => ({ ...p, rank: i + 1 }));
  const colleges = [...new Set((await User.find()).map((u) => u.college).filter(Boolean))].sort();
  res.json({ people: ranked, meId: req.user._id, colleges });
}

export async function publicProfile(req, res) {
  const user = await User.findOne({ handle: req.params.handle });
  if (!user) return res.status(404).json({ error: "User not found" });
  const profile = await buildProfile(user);
  const subs = await Submission.find({ user: user._id });
  const tasks = getTasksForTrack(user.activeTrackId || user.trackId);
  const subMap = new Map(subs.map((s) => [s.day, s]));
  const currentDay = currentDayFor(user.startedAt);
  const challenge = tasks.slice(0, 60).map((t, i) => {
    const d = i + 1;
    const sub = subMap.get(d);
    let status = "locked";
    if (sub) status = "completed";
    else if (d < currentDay) status = "missed";
    else if (d === currentDay) status = "today";
    return {
      day: d,
      title: `Day ${d}: ${t.title}`,
      brief: t.brief,
      goal: t.goal,
      steps: t.steps,
      estimateMins: t.mins,
      status,
      difficulty: t.difficulty,
    };
  });
  const myRating = await Rating.findOne({ fromUser: req.user._id, toUser: user._id });
  const performance = await getPerformance(user._id);
  res.json({ profile, challenge, myStars: myRating?.stars || null, performance });
}

export async function rateUserHandler(req, res) {
  const target = await User.findOne({ handle: req.params.handle });
  if (!target) return res.status(404).json({ error: "User not found" });
  if (String(target._id) === String(req.user._id)) {
    return res.status(400).json({ error: "Cannot rate yourself" });
  }
  const stars = Number(req.body.stars);
  if (!stars || stars < 1 || stars > 5) return res.status(422).json({ error: "Stars must be 1-5" });
  let r = await Rating.findOne({ fromUser: req.user._id, toUser: target._id });
  if (r) {
    r.stars = stars;
    await r.save();
  } else {
    r = await Rating.create({ fromUser: req.user._id, toUser: target._id, stars });
  }
  const all = await Rating.find({ toUser: target._id });
  const avg = all.length ? all.reduce((a, x) => a + x.stars, 0) / all.length : 0;
  target.ratingAvg = avg;
  target.ratingCount = all.length;
  await target.save();
  res.json({ avg, count: all.length });
}

export async function myPerformance(req, res) {
  const pts = await getPerformance(req.user._id);
  res.json({ performance: pts });
}

export async function myStreak(req, res) {
  const subs = await Submission.find({ user: req.user._id });
  const subDays = new Set(subs.map((s) => s.day));
  const currentDay = currentDayFor(req.user.startedAt);
  const missedDays = getMissedDays(subDays, currentDay);
  const { longest, current } = computeStreaks(subDays, currentDay);
  const tasks = getTasksForTrack(req.user.activeTrackId || req.user.trackId);
  const missedDetails = missedDays.map((d) => {
    const t = tasks[d - 1];
    return { day: d, title: t ? t.title : `Day ${d}`, difficulty: t?.difficulty || "Medium" };
  });
  res.json({
    currentStreak: current,
    longestStreak: longest,
    currentDay,
    missedDays,
    missedDetails,
    missedCount: missedDays.length,
    completed: subs.length,
    percent: Math.round((subs.length / 60) * 100),
  });
}

export async function updateReminder(req, res) {
  const u = req.user;
  if (typeof req.body.enabled === "boolean") u.reminderEnabled = req.body.enabled;
  if (typeof req.body.time === "string" && /^\d{2}:\d{2}$/.test(req.body.time)) u.reminderTime = req.body.time;
  await u.save();
  res.json({ ok: true, reminderEnabled: u.reminderEnabled, reminderTime: u.reminderTime });
}

export async function uploadAvatar(req, res) {
  const { avatarUrl } = req.body;
  if (!avatarUrl || typeof avatarUrl !== "string") return res.status(400).json({ error: "No image provided" });
  if (avatarUrl.length > 500000) return res.status(400).json({ error: "Image too large (max 400KB). Compress it." });
  if (!avatarUrl.startsWith("data:image/") && !avatarUrl.startsWith("http")) {
    return res.status(400).json({ error: "Invalid image format" });
  }
  req.user.avatarUrl = avatarUrl;
  await req.user.save();
  res.json({ ok: true, avatarUrl });
}

export { buildProfile, getPerformance, currentDayFor };
