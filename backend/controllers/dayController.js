import Submission from "../models/Submission.js";
import { getTasksForTrack } from "../utils/trackTasks.js";

function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  return Math.min(Math.max(Math.floor(ms / 86400000) + 1, 1), 60);
}

export async function getDay(req, res) {
  const n = Number(req.params.day);
  if (!Number.isInteger(n) || n < 1 || n > 60) return res.status(400).json({ error: "Invalid day" });
  const trackId = req.query.track || req.user?.activeTrackId || req.user?.trackId || "webdev";
  const tasks = getTasksForTrack(trackId);
  const lib = tasks[(n - 1) % tasks.length];
  let status = "locked";
  let proof = null;

  if (!req.user) {
    status = n === 1 ? "today" : "locked";
  } else {
    const subs = await Submission.find({ user: req.user._id });
    const subMap = new Map(subs.map((s) => [s.day, s]));
    const currentDay = currentDayFor(req.user.startedAt || Date.now());
    const sub = subMap.get(n);
    if (sub) status = "completed";
    else if (n < currentDay) status = "missed";
    else if (n === currentDay) status = "today";
    else status = "locked";
    proof = sub ? { github: sub.githubUrl, linkedin: sub.linkedinUrl } : null;
  }

  const day = {
    day: n,
    title: `Day ${n}: ${lib.title}`,
    brief: lib.brief,
    goal: lib.goal,
    steps: lib.steps,
    estimateMins: lib.mins,
    status,
    difficulty: lib.difficulty,
    proof,
  };
  res.json({ day, isGuest: !req.user });
}

export async function submitDay(req, res) {
  const n = Number(req.params.day);
  if (!Number.isInteger(n) || n < 1 || n > 60) return res.status(400).json({ error: "Invalid day" });

  const isDSA = (req.user.activeTrackId || req.user.trackId) === "dsa";
  const { github, linkedin } = req.body;

  if (isDSA) {
    await Submission.findOneAndUpdate(
      { user: req.user._id, day: n },
      { githubUrl: `dsa://solved/day-${n}`, linkedinUrl: `dsa://solved/day-${n}` },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.json({ ok: true, message: `Day ${n} submitted via DSA — streak updated 🔥` });
  }

  const ghOk = /^https?:\/\/(www\.)?github\.com\/.+/.test(github || "");
  const liOk = /^https?:\/\/(www\.)?linkedin\.com\/.+/.test(linkedin || "");
  if (!ghOk || !liOk) {
    const errors = {};
    if (!ghOk) errors.github = "Enter a valid github.com link.";
    if (!liOk) errors.linkedin = "Enter a valid linkedin.com link.";
    return res.status(422).json({ ok: false, errors });
  }

  await Submission.findOneAndUpdate(
    { user: req.user._id, day: n },
    { githubUrl: github, linkedinUrl: linkedin },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return res.json({ ok: true, message: `Day ${n} submitted 🎉 — streak updated` });
}
