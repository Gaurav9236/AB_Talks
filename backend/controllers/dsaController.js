import mongoose from "mongoose";
import { DSA_QUESTIONS, getDSAForDay } from "../utils/dsa.js";
import { getEnriched, mockJudge } from "../utils/dsaSolver.js";
import DsaProgress from "../models/DsaProgress.js";
import Submission from "../models/Submission.js";
import { mockSubmissions, mockDsaProgress, MOCK_USER } from "../middleware/authMiddleware.js";

function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  const d = Math.floor(ms / (1000*60*60*24))+1;
  return Math.min(Math.max(d,1),60);
}

async function syncStreakMock(day) {
  if(!mockSubmissions.find(s=>s.day===day)){
    mockSubmissions.push({ userId: MOCK_USER._id, day, githubUrl: `dsa://solved/day-${day}`, linkedinUrl: `dsa://solved/day-${day}` });
  }
}

export async function listDSA(req, res) {
  const isMock = req.user?.isMock;
  if (isMock) {
    const doneSet = new Set(mockDsaProgress.filter(p=>p.completed).map(p => p.questionDay));
    const codeMap = new Map(mockDsaProgress.map(p=>[p.questionDay,{code:p.code,language:p.language}]));
    const start = currentDayFor(MOCK_USER.startedAt); // 1
    const list = DSA_QUESTIONS.map(q=>{
      const e=getEnriched(q.day);
      let completed=doneSet.has(q.day);
      let isToday=q.day===start;
      return {...e, completed, isToday, savedCode:codeMap.get(q.day)?.code||"", savedLanguage:codeMap.get(q.day)?.language||"javascript"};
    });
    return res.json({ questions: list, isGuest:false });
  }
  let doneSet = new Set();
  let codeMap = new Map();
  let start = 12;
  let isGuest = !req.user;
  if (!isGuest && !req.user?.isMock) {
    if (mongoose.connection.readyState === 1 && !req.user.isInMemory) {
      try {
        const progress = await DsaProgress.find({ user: req.user._id });
        doneSet = new Set(progress.filter(p=>p.completed).map(p => p.questionDay));
        codeMap = new Map(progress.map(p=>[p.questionDay,{code:p.code,language:p.language}]));
      } catch {}
    } else {
      const userDsa = mockDsaProgress.filter(p => String(p.userId) === String(req.user._id));
      doneSet = new Set(userDsa.filter(p=>p.completed).map(p => p.questionDay));
      codeMap = new Map(userDsa.map(p=>[p.questionDay,{code:p.code,language:p.language}]));
    }
    start = currentDayFor(req.user.startedAt || Date.now());
  }
  const list = DSA_QUESTIONS.map(q=>{
    const e=getEnriched(q.day);
    return {...e, completed: isGuest ? false : doneSet.has(q.day), isToday: isGuest ? q.day===12 : q.day===start, savedCode: isGuest ? "" : codeMap.get(q.day)?.code||"", savedLanguage: isGuest ? "javascript" : codeMap.get(q.day)?.language||"javascript"};
  });
  res.json({ questions: list, isGuest });
}

export async function getDSA(req,res){
  const day=Number(req.params.day);
  const q=getDSAForDay(day);
  if(!q) return res.status(404).json({error:"Not found"});
  const isMock = req.user?.isMock;
  if (isMock) {
    const prog=mockDsaProgress.filter(p=>p.questionDay===day);
    const done=prog.some(p=>p.completed);
    const saved=prog[0];
    const e=getEnriched(day);
    return res.json({...e, completed:done, savedCode:saved?.code||"", savedLanguage:saved?.language||"javascript"});
  }
  if (!req.user) {
    const e=getEnriched(day);
    return res.json({...e, completed:false, savedCode:"", savedLanguage:"javascript"});
  }
  const prog=await DsaProgress.find({user:req.user._id, questionDay:day});
  const done=prog.some(p=>p.completed);
  const saved=prog[0];
  const e=getEnriched(day);
  res.json({...e, completed:done, savedCode:saved?.code||"", savedLanguage:saved?.language||"javascript"});
}

export async function toggleDSA(req,res){
  const isMock = req.user?.isMock;
  if (isMock) {
    const day=Number(req.params.day);
    if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
    let existing=mockDsaProgress.find(p=>p.questionDay===day);
    if(existing){
      if(existing.completed){
        existing.completed=false;
        const idx=mockSubmissions.findIndex(s=>s.day===day && s.githubUrl.startsWith("dsa://"));
        if(idx>=0) mockSubmissions.splice(idx,1);
        return res.json({completed:false});
      } else {
        existing.completed=true;
        await syncStreakMock(day);
        return res.json({completed:true});
      }
    } else {
      mockDsaProgress.push({ userId: MOCK_USER._id, questionDay:day, trackId:"dsa", completed:true, code:"", language:"javascript" });
      await syncStreakMock(day);
      res.json({completed:true});
    }
  }
  if (!req.user) return res.status(401).json({ error: "Login required. Please login to save progress." });
  const day=Number(req.params.day);
  if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
  const existing=await DsaProgress.findOne({user:req.user._id, questionDay:day});
  if(existing){
    if(existing.completed){
      existing.completed=false; await existing.save();
      await Submission.deleteOne({ user: req.user._id, day, githubUrl: { $regex: "^dsa://" } });
      return res.json({completed:false});
    } else {
      existing.completed=true; await existing.save();
      const ex=await Submission.findOne({ user: req.user._id, day });
      if(!ex) await Submission.create({ user: req.user._id, day, githubUrl: `dsa://solved/day-${day}`, linkedinUrl: `dsa://solved/day-${day}` });
      return res.json({completed:true});
    }
  } else {
    await DsaProgress.create({user:req.user._id, questionDay:day, completed:true});
    const ex=await Submission.findOne({ user: req.user._id, day });
    if(!ex) await Submission.create({ user: req.user._id, day, githubUrl: `dsa://solved/day-${day}`, linkedinUrl: `dsa://solved/day-${day}` });
    res.json({completed:true});
  }
}

export async function runCode(req,res){
  const isMock = req.user?.isMock;
  if (isMock) {
    const day=Number(req.params.day);
    if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
    const {code="", language="javascript"}=req.body;
    if(!code.trim()) return res.status(422).json({error:"Write some code first"});
    let prog=mockDsaProgress.find(p=>p.questionDay===day);
    if(prog){ prog.code=code; prog.language=language; }
    else mockDsaProgress.push({ userId: MOCK_USER._id, questionDay:day, trackId:"dsa", code, language, completed:false });
    const result=mockJudge(code, language);
    const e=getEnriched(day);
    return res.json({...result, testCases:e.testCases});
  }
  if (!req.user) return res.status(401).json({ error: "Login required to run code. Please login first." });
  const day=Number(req.params.day);
  if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
  const {code="", language="javascript"}=req.body;
  if(!code.trim()) return res.status(422).json({error:"Write some code first"});
  let prog=await DsaProgress.findOne({user:req.user._id, questionDay:day});
  if(prog){ prog.code=code; prog.language=language; await prog.save(); }
  else await DsaProgress.create({user:req.user._id, questionDay:day, code, language, completed:false});
  const result=mockJudge(code, language);
  const e=getEnriched(day);
  res.json({...result, testCases:e.testCases});
}

export async function submitCode(req,res){
  const isMock = req.user?.isMock;
  if (isMock) {
    const day=Number(req.params.day);
    if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
    const {code="", language="javascript"}=req.body;
    if(!code.trim()) return res.status(422).json({error:"Write some code"});
    const result=mockJudge(code, language);
    if(result.passed <2) return res.json({ok:false, ...result, message:"Fix failing tests before submitting. Need at least 2/3 to pass."});
    let prog=mockDsaProgress.find(p=>p.questionDay===day);
    if(prog){ prog.code=code; prog.language=language; prog.completed=true; }
    else mockDsaProgress.push({ userId: MOCK_USER._id, questionDay:day, trackId:"dsa", code, language, completed:true });
    await syncStreakMock(day);
    return res.json({ok:true, ...result, message:"Submitted! Streak updated 🔥 — refresh dashboard"});
  }
  if (!req.user) return res.status(401).json({ error: "Login required to submit. Please login first." });
  const day=Number(req.params.day);
  if(!getDSAForDay(day)) return res.status(404).json({error:"Not found"});
  const {code="", language="javascript"}=req.body;
  if(!code.trim()) return res.status(422).json({error:"Write some code"});
  const result=mockJudge(code, language);
  if(result.passed <2) return res.json({ok:false, ...result, message:"Fix failing tests before submitting. Need at least 2/3 to pass."});
  let prog=await DsaProgress.findOne({user:req.user._id, questionDay:day});
  if(prog){ prog.code=code; prog.language=language; prog.completed=true; await prog.save(); }
  else await DsaProgress.create({user:req.user._id, questionDay:day, code, language, completed:true});
  const ex=await Submission.findOne({ user: req.user._id, day });
  if(!ex) await Submission.create({ user: req.user._id, day, githubUrl: `dsa://solved/day-${day}`, linkedinUrl: `dsa://solved/day-${day}` });
  res.json({ok:true, ...result, message:"Submitted! Streak updated 🔥 — check dashboard"});
}
