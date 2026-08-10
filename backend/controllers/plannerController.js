import Planner from "../models/Planner.js";
import { getTasksForTrack } from "../utils/trackTasks.js";
import { MOCK_USER } from "../middleware/authMiddleware.js";

// in-memory for FREE MODE mock
let mockPlanners = [];

function generateDays(title, trackId) {
  const tasks = getTasksForTrack(trackId);
  // create 60 days: first 3 custom intro, then track tasks, then revision
  return Array.from({ length: 60 }, (_, i) => {
    const day = i + 1;
    const t = tasks[i % tasks.length];
    if (day === 1) return { day, title: `Kickoff: ${title}`, brief: `Define your goal for "${title}" and set up workspace`, goal: `Clear roadmap for 60 days`, completed: false };
    if (day === 60) return { day, title: "Final showcase & reflection", brief: "Bundle all 60 days of work into a portfolio piece", goal: "Shareable portfolio link", completed: false };
    return { day, title: t.title, brief: t.brief, goal: t.goal, completed: false };
  });
}

export async function listPlanners(req, res) {
  if (req.user?.isMock) {
    return res.json({ planners: mockPlanners });
  }
  const planners = await Planner.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ planners });
}

export async function getPlanner(req, res) {
  const id = req.params.id;
  if (req.user?.isMock) {
    const p = mockPlanners.find(x => String(x._id) === String(id));
    if (!p) return res.status(404).json({ error: "Not found" });
    return res.json({ planner: p });
  }
  const p = await Planner.findOne({ _id: id, user: req.user._id });
  if (!p) return res.status(404).json({ error: "Not found" });
  res.json({ planner: p });
}

export async function createPlanner(req, res) {
  const { title, description, trackId = "webdev" } = req.body;
  if (!title || title.trim().length < 3) return res.status(422).json({ error: "Title must be at least 3 characters" });
  const validTracks = ["webdev","dsa","ai","mobile"];
  const track = validTracks.includes(trackId) ? trackId : "webdev";
  const days = generateDays(title.trim(), track);

  if (req.user?.isMock) {
    const p = {
      _id: String(Date.now()),
      user: MOCK_USER._id,
      title: title.trim(),
      description: (description||"").trim(),
      trackId: track,
      days,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockPlanners.unshift(p);
    return res.status(201).json({ ok: true, planner: p });
  }

  const p = await Planner.create({
    user: req.user._id,
    title: title.trim(),
    description: (description||"").trim(),
    trackId: track,
    days,
  });
  res.status(201).json({ ok: true, planner: p });
}

export async function toggleDay(req, res) {
  const { id, day } = req.params;
  const dayNum = Number(day);
  if (req.user?.isMock) {
    const p = mockPlanners.find(x => String(x._id) === String(id));
    if (!p) return res.status(404).json({ error: "Not found" });
    const d = p.days.find(x => x.day === dayNum);
    if (!d) return res.status(404).json({ error: "Day not found" });
    d.completed = !d.completed;
    return res.json({ ok: true, planner: p });
  }
  const p = await Planner.findOne({ _id: id, user: req.user._id });
  if (!p) return res.status(404).json({ error: "Not found" });
  const d = p.days.find(x => x.day === dayNum);
  if (!d) return res.status(404).json({ error: "Day not found" });
  d.completed = !d.completed;
  await p.save();
  res.json({ ok: true, planner: p });
}

export async function deletePlanner(req, res) {
  const id = req.params.id;
  if (req.user?.isMock) {
    mockPlanners = mockPlanners.filter(x => String(x._id) !== String(id));
    return res.json({ ok: true });
  }
  await Planner.deleteOne({ _id: id, user: req.user._id });
  res.json({ ok: true });
}
