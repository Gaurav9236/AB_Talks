import mongoose from "mongoose";
import Submission from "../models/Submission.js";
import { getTasksForTrack } from "../utils/trackTasks.js";
import { mockSubmissions, MOCK_USER } from "../middleware/authMiddleware.js";

function currentDayFor(startedAt){
  const ms=Date.now()-new Date(startedAt).getTime();
  return Math.min(Math.max(Math.floor(ms/86400000)+1,1),60);
}

export async function getDay(req,res){
  const n=Number(req.params.day);
  if(!Number.isInteger(n) || n<1 || n>60) return res.status(400).json({error:"Invalid day"});
  const isMock = req.user?.isMock;
  const trackId = req.query.track || req.user?.activeTrackId || req.user?.trackId || "webdev";
  const tasks=getTasksForTrack(trackId);
  const lib=tasks[(n-1)%tasks.length];
  let sub = null;
  let status = "locked";
  let proof = null;
  if (isMock) {
    const subMap=new Map(mockSubmissions.map(s=>[s.day,s]));
    const currentDay=currentDayFor(MOCK_USER.startedAt); // 1 = true today
    sub=subMap.get(n);
    if(sub) status="completed";
    else if(n===currentDay) status="today";
    else if(n<currentDay) status="missed";
    else status="locked";
    // For free mode, /day/12 should still show task as preview even when locked
    // Keep locked status for Day 12 so dashboard stays Day 1, but DayPage will render task in preview mode
    proof = sub? {github:sub.githubUrl, linkedin:sub.linkedinUrl} : null;
  } else if (!req.user) {
    status = n===1 ? "today" : (n===12 ? "today" : "locked"); // guest: Day 1 and Day 12 both today for bot
  } else {
    let subs = [];
    if (mongoose.connection.readyState === 1 && !req.user.isInMemory) {
      try {
        subs = await Submission.find({user:req.user._id});
      } catch {}
    } else {
      subs = mockSubmissions.filter(s => String(s.userId) === String(req.user._id));
    }
    const subMap=new Map(subs.map(s=>[s.day,s]));
    const currentDay=currentDayFor(req.user.startedAt || Date.now());
    sub=subMap.get(n);
    if(sub) status="completed"; else if(n<currentDay) status="missed"; else if(n===currentDay) status="today"; else status="locked";
    proof = sub? {github:sub.githubUrl, linkedin:sub.linkedinUrl} : null;
  }
  const day={
    day:n, title:`Day ${n}: ${lib.title}`, brief:lib.brief, goal:lib.goal, steps:lib.steps, estimateMins:lib.mins, status, difficulty: lib.difficulty,
    proof
  };
  res.json({day, isGuest: !req.user || isMock});
}

export async function submitDay(req,res){
  const n=Number(req.params.day);
  if(!Number.isInteger(n) || n<1 || n>60) return res.status(400).json({error:"Invalid day"});
  const isMock = req.user?.isMock;
  if (isMock || !req.user) {
    const existing = mockSubmissions.find(s=>s.day===n && String(s.userId) === String(MOCK_USER._id));
    if(existing){
      existing.githubUrl = req.body.github || `mock://day-${n}`;
      existing.linkedinUrl = req.body.linkedin || `mock://day-${n}`;
    } else {
      mockSubmissions.push({ userId: MOCK_USER._id, day:n, githubUrl: req.body.github || `mock://day-${n}`, linkedinUrl: req.body.linkedin || `mock://day-${n}` });
    }
    return res.json({ok:true, message:`Day ${n} submitted 🎉 — streak updated. Refresh dashboard.`});
  }

  const isDSA = (req.user.activeTrackId||req.user.trackId)==="dsa";
  const {github, linkedin}=req.body;

  if (mongoose.connection.readyState === 1 && !req.user.isInMemory) {
    try {
      if(isDSA){
        await Submission.findOneAndUpdate(
          {user:req.user._id, day:n},
          {githubUrl: `dsa://solved/day-${n}`, linkedinUrl: `dsa://solved/day-${n}`},
          {upsert:true, new:true, setDefaultsOnInsert:true}
        );
        return res.json({ok:true, message:`Day ${n} submitted via DSA — streak updated 🔥`});
      }
      const ghOk=/^https?:\/\/(www\.)?github\.com\/.+/.test(github||"");
      const liOk=/^https?:\/\/(www\.)?linkedin\.com\/.+/.test(linkedin||"");
      if(!ghOk || !liOk){
        const errors={};
        if(!ghOk) errors.github="Enter a valid github.com link.";
        if(!liOk) errors.linkedin="Enter a valid linkedin.com link.";
        return res.status(422).json({ok:false, errors});
      }
      await Submission.findOneAndUpdate(
        {user:req.user._id, day:n},
        {githubUrl: github, linkedinUrl: linkedin},
        {upsert:true, new:true, setDefaultsOnInsert:true}
      );
      return res.json({ok:true, message:`Day ${n} submitted 🎉 — streak updated`});
    } catch (err) {
      console.warn("DB submitDay error, falling back to memory:", err.message);
    }
  }

  // Memory fallback
  const existing = mockSubmissions.find(s=>s.day===n && String(s.userId) === String(req.user._id));
  if(existing){
    existing.githubUrl = github || `day-${n}`;
    existing.linkedinUrl = linkedin || `day-${n}`;
  } else {
    mockSubmissions.push({ userId: req.user._id, day:n, githubUrl: github || `day-${n}`, linkedinUrl: linkedin || `day-${n}` });
  }
  res.json({ok:true, message:`Day ${n} submitted 🎉 — streak updated`});
}
