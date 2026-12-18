import { DSA_QUESTIONS, getDSAForDay } from "../utils/dsa.js";
import { getEnriched, runJudge } from "../utils/dsaSolver.js";
import DsaProgress from "../models/DsaProgress.js";
import Submission from "../models/Submission.js";

function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  const d = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  return Math.min(Math.max(d, 1), 60);
}

export async function listDSA(req, res) {
  let doneSet = new Set();
  let codeMap = new Map();
  let start = 1;
  const isGuest = !req.user;

  if (!isGuest) {
    const progress = await DsaProgress.find({ user: req.user._id });
    doneSet = new Set(progress.filter((p) => p.completed).map((p) => p.questionDay));
    codeMap = new Map(progress.map((p) => [p.questionDay, { code: p.code, language: p.language }]));
    start = currentDayFor(req.user.startedAt || Date.now());
  }

  const list = DSA_QUESTIONS.map((q) => {
    const e = getEnriched(q.day);
    return {
      ...e,
      completed: isGuest ? false : doneSet.has(q.day),
      isToday: q.day === start,
      savedCode: isGuest ? "" : codeMap.get(q.day)?.code || "",
      savedLanguage: isGuest ? "javascript" : codeMap.get(q.day)?.language || "javascript",
    };
  });
  res.json({ questions: list, isGuest });
}

export async function getDSA(req, res) {
  const day = Number(req.params.day);
  const q = getDSAForDay(day);
  if (!q) return res.status(404).json({ error: "Not found" });
  if (!req.user) {
    const e = getEnriched(day);
    return res.json({ ...e, completed: false, savedCode: "", savedLanguage: "javascript" });
  }
  const prog = await DsaProgress.find({ user: req.user._id, questionDay: day });
  const done = prog.some((p) => p.completed);
  const saved = prog[0];
  const e = getEnriched(day);
  res.json({ ...e, completed: done, savedCode: saved?.code || "", savedLanguage: saved?.language || "javascript" });
}

export async function toggleDSA(req, res) {
  const day = Number(req.params.day);
  if (!getDSAForDay(day)) return res.status(404).json({ error: "Not found" });
  const existing = await DsaProgress.findOne({ user: req.user._id, questionDay: day });
  if (existing) {
    if (existing.completed) {
      existing.completed = false;
      await existing.save();
      await Submission.deleteOne({ user: req.user._id, day, githubUrl: { $regex: "^dsa://" } });
      return res.json({ completed: false });
    }
    existing.completed = true;
    await existing.save();
    const ex = await Submission.findOne({ user: req.user._id, day });
    if (!ex) {
      await Submission.create({
        user: req.user._id,
        day,
        githubUrl: `dsa://solved/day-${day}`,
        linkedinUrl: `dsa://solved/day-${day}`,
      });
    }
    return res.json({ completed: true });
  }
  await DsaProgress.create({ user: req.user._id, questionDay: day, completed: true });
  const ex = await Submission.findOne({ user: req.user._id, day });
  if (!ex) {
    await Submission.create({
      user: req.user._id,
      day,
      githubUrl: `dsa://solved/day-${day}`,
      linkedinUrl: `dsa://solved/day-${day}`,
    });
  }
  return res.json({ completed: true });
}

export async function runCode(req, res) {
  const day = Number(req.params.day);
  if (!getDSAForDay(day)) return res.status(404).json({ error: "Not found" });
  const { code = "", language = "javascript" } = req.body;
  if (!code.trim()) return res.status(422).json({ error: "Write some code first" });
  let prog = await DsaProgress.findOne({ user: req.user._id, questionDay: day });
  if (prog) {
    prog.code = code;
    prog.language = language;
    await prog.save();
  } else {
    await DsaProgress.create({ user: req.user._id, questionDay: day, code, language, completed: false });
  }
  const result = await runJudge(day, code, language);
  const e = getEnriched(day);
  if (result.unavailable) {
    return res.status(503).json({ ...result, testCases: e.testCases });
  }
  return res.json({ ...result, testCases: e.testCases });
}

export async function submitCode(req, res) {
  const day = Number(req.params.day);
  if (!getDSAForDay(day)) return res.status(404).json({ error: "Not found" });
  const { code = "", language = "javascript" } = req.body;
  if (!code.trim()) return res.status(422).json({ error: "Write some code" });
  const result = await runJudge(day, code, language);
  if (result.unavailable) {
    return res.status(503).json({ ok: false, ...result });
  }
  if (result.passed < result.total || result.total === 0) {
    return res.json({ ok: false, ...result, message: "Fix failing tests before submitting." });
  }
  let prog = await DsaProgress.findOne({ user: req.user._id, questionDay: day });
  if (prog) {
    prog.code = code;
    prog.language = language;
    prog.completed = true;
    await prog.save();
  } else {
    await DsaProgress.create({ user: req.user._id, questionDay: day, code, language, completed: true });
  }
  const ex = await Submission.findOne({ user: req.user._id, day });
  if (!ex) {
    await Submission.create({
      user: req.user._id,
      day,
      githubUrl: `dsa://solved/day-${day}`,
      linkedinUrl: `dsa://solved/day-${day}`,
    });
  }
  return res.json({ ok: true, ...result, message: "Submitted! Streak updated 🔥 — check dashboard" });
}
