import { getTasksForTrack } from "../utils/trackTasks.js";
import DsaProgress from "../models/DsaProgress.js";
import Submission from "../models/Submission.js";
import { getEnriched } from "../utils/dsaSolver.js";
import { DSA_QUESTIONS } from "../utils/dsa.js";
import { mockSubmissions, mockDsaProgress, MOCK_USER } from "../middleware/authMiddleware.js";

function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  return Math.min(Math.max(Math.floor(ms / 86400000) + 1, 1), 60);
}

function enrichTask(task, day, isDSA) {
  if (isDSA) {
    const q = DSA_QUESTIONS.find(x => x.day === day);
    if (q) return getEnriched(day);
  }
  return {
    day,
    title: task.title,
    difficulty: task.difficulty || "Medium",
    topic: isDSA ? "DSA" : task.title.split(" ")[0],
    description: task.brief,
    example: task.goal,
    constraints: `~${task.mins} min`,
    link: `https://abtalks.dev/challenge/${day}`,
    hint: task.steps ? task.steps.join(" → ") : task.goal,
    brief: task.brief,
    goal: task.goal,
    steps: task.steps,
    mins: task.mins,
    starterCode: isDSA ? getEnriched(day)?.starterCode : null,
    testCases: isDSA ? getEnriched(day)?.testCases : null,
  };
}

export async function listChallenge(req, res) {
  const track = (req.query.track || req.user?.activeTrackId || req.user?.trackId || "webdev").toLowerCase();
  const valid = ["webdev","dsa","ai","mobile"];
  const activeTrack = valid.includes(track) ? track : "webdev";
  const tasks = getTasksForTrack(activeTrack);
  const isDSA = activeTrack === "dsa";
  const isMock = req.user?.isMock;

  if (isMock) {
    const doneSet = new Set(mockSubmissions.map(s=>s.day));
    // also include DsaProgress for DSA track
    for(const p of mockDsaProgress.filter(p=>p.completed && p.trackId===activeTrack)) doneSet.add(p.questionDay);
    const codeMap = new Map(mockDsaProgress.filter(p=>p.trackId===activeTrack).map(p=>[p.questionDay, {code:p.code,language:p.language}]));
    const start = currentDayFor(MOCK_USER.startedAt); // 1
    const list = tasks.slice(0,60).map((task, idx)=>{
      const day = idx+1;
      const enriched = enrichTask(task, day, isDSA);
      const isDone = doneSet.has(day);
      let isToday=false;
      let status="locked";
      if(isDone) { status="completed"; isToday=false; }
      else if(day===start) { status="today"; isToday=true; }
      else if(day < start) { status="missed"; }
      else { status="locked"; }
      // For mock, Day 1 is primary today, Day 12 also today for /day/12 screenshot
      if(day===1 && !isDone) { status="today"; isToday=true; } // Day 1 is true today
      return {
        ...enriched,
        completed: isDone,
        isToday,
        status,
        savedCode: codeMap.get(day)?.code || "",
        savedLanguage: codeMap.get(day)?.language || "javascript",
        trackId: activeTrack
      };
    });
    return res.json({ track: activeTrack, questions: list, challenges: list, isGuest: false });
  }

  let doneSet = new Set();
  let codeMap = new Map();
  let start = 1;
  let isGuest = !req.user;
  if (!isGuest) {
    const progress = await DsaProgress.find({ user: req.user._id, trackId: activeTrack });
    const subs = await Submission.find({ user: req.user._id });
    const subSet = new Set(subs.map(s=>s.day));
    if (isDSA) {
      doneSet = new Set(progress.filter(p=>p.completed).map(p=>p.questionDay));
      for (const d of subSet) doneSet.add(d);
    } else {
      doneSet = subSet;
    }
    codeMap = new Map(progress.map(p=>[p.questionDay, {code:p.code,language:p.language}]));
    start = currentDayFor(req.user.startedAt);
  }

  const list = tasks.slice(0,60).map((task, idx)=>{
    const day = idx+1;
    const enriched = enrichTask(task, day, isDSA);
    const isDone = doneSet.has(day);
    let isToday = false;
    let status = "locked";
    if (isGuest) {
      isToday = day === 12;
      status = isDone ? "completed" : (isToday ? "today" : "locked");
    } else {
      isToday = day === start;
      if (isDone) status = "completed";
      else if (isToday) status = "today";
      else if (day < start) status = "missed";
      else status = "locked";
    }
    return {
      ...enriched,
      completed: isDone,
      isToday,
      status,
      savedCode: codeMap.get(day)?.code || "",
      savedLanguage: codeMap.get(day)?.language || "javascript",
      trackId: activeTrack
    };
  });
  res.json({ track: activeTrack, questions: list, challenges: list, isGuest });
}

export async function getChallengeDay(req, res) {
  const day = Number(req.params.day);
  const track = (req.query.track || req.user?.activeTrackId || req.user?.trackId || "webdev").toLowerCase();
  const tasks = getTasksForTrack(track);
  const task = tasks[day-1];
  if (!task) return res.status(404).json({ error: "Not found" });
  const isDSA = track === "dsa";
  const enriched = enrichTask(task, day, isDSA);
  const isMock = req.user?.isMock;
  let done = false;
  let saved = null;
  if (isMock) {
    done = mockSubmissions.some(s=>s.day===day) || mockDsaProgress.some(p=>p.questionDay===day && p.trackId===track && p.completed);
    saved = mockDsaProgress.find(p=>p.questionDay===day && p.trackId===track);
  } else if (req.user) {
    const prog = await DsaProgress.find({ user: req.user._id, trackId: track, questionDay: day });
    const sub = await Submission.findOne({ user: req.user._id, day });
    done = prog.some(p=>p.completed) || !!sub;
    saved = prog[0];
  }
  res.json({ ...enriched, completed: done, savedCode: saved?.code || "", savedLanguage: saved?.language || "javascript", trackId: track });
}

export async function submitChallenge(req,res){
  const isMock = req.user?.isMock;
  if (isMock) {
    const day = Number(req.params.day);
    const track = (req.query.track || req.user.activeTrackId || "webdev").toLowerCase();
    if(!mockSubmissions.find(s=>s.day===day)){
      mockSubmissions.push({ userId: MOCK_USER._id, day, githubUrl: `challenge://${track}/day-${day}`, linkedinUrl: `challenge://${track}/day-${day}` });
    }
    return res.json({ ok:true, message:"Challenge submitted — streak updated 🔥 (mock)" });
  }
  if (!req.user) return res.status(401).json({ error: "Login required to submit. Please login first." });
  const day = Number(req.params.day);
  const track = (req.query.track || req.user.activeTrackId || "webdev").toLowerCase();
  await Submission.findOneAndUpdate(
    { user: req.user._id, day },
    { githubUrl: `challenge://${track}/day-${day}`, linkedinUrl: `challenge://${track}/day-${day}` },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ ok:true, message:"Challenge submitted — streak updated 🔥" });
}
