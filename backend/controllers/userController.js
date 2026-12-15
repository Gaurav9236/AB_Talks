import mongoose from "mongoose";
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import Rating from "../models/Rating.js";
import { mockSubmissions, mockDsaProgress, MOCK_USER } from "../middleware/authMiddleware.js";
import { getTasksForTrack } from "../utils/trackTasks.js";

const TRACKS = [
  {id:"webdev", name:"Web Development", emoji:"🌐", color:"#f59e0b"},
  {id:"ai", name:"AI & ML", emoji:"🤖", color:"#84cc16"},
  {id:"mobile", name:"Mobile", emoji:"📱", color:"#0ea5e9"},
  {id:"dsa", name:"DSA", emoji:"🧩", color:"#d946ef"},
];
function trackOf(id){ return TRACKS.find(t=>t.id===id)||TRACKS[0]; }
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
function getMissedDays(subDays, currentDay){
  const missed=[];
  for(let d=1; d<currentDay; d++){ if(!subDays.has(d)) missed.push(d); }
  return missed;
}
function mockAvatar(){ return MOCK_USER.avatarUrl || ""; }

async function buildProfile(user){
  const isMock = user?.isMock || String(user._id)==="000000000000000000000001";
  if (isMock) {
    const subs = mockSubmissions;
    const subDays=new Set(subs.map(s=>s.day));
    const currentDay=currentDayFor(MOCK_USER.startedAt); // Day 1
    const {longest, current}=computeStreaks(subDays, currentDay);
    const missedDays = getMissedDays(subDays, currentDay);
    return {
      id: MOCK_USER._id, name:MOCK_USER.name, handle:MOCK_USER.handle, college:MOCK_USER.college, bio:MOCK_USER.bio,
      track: trackOf(MOCK_USER.activeTrackId), trackId: MOCK_USER.trackId, trackIds: MOCK_USER.trackIds, activeTrackId: MOCK_USER.activeTrackId,
      tracks: MOCK_USER.trackIds.map(id=>trackOf(id)),
      githubUrl:MOCK_USER.githubUrl, linkedinUrl:MOCK_USER.linkedinUrl, avatarUrl: mockAvatar(),
      startedAt:MOCK_USER.startedAt, currentDay, completed: subs.length, currentStreak: current, longestStreak: longest,
      percent: Math.round(subs.length/60*100), emptyProfile: !MOCK_USER.college && !MOCK_USER.bio,
      ratingAvg:MOCK_USER.ratingAvg, ratingCount:MOCK_USER.ratingCount,
      reminderEnabled:MOCK_USER.reminderEnabled, reminderTime:MOCK_USER.reminderTime,
      missedDays, missedCount: missedDays.length, totalMissed: missedDays.length
    };
  }

  let subs = [];
  if (mongoose.connection.readyState === 1 && !user.isInMemory) {
    try {
      subs = await Submission.find({user:user._id});
    } catch {}
  } else {
    subs = mockSubmissions.filter(s => String(s.userId) === String(user._id));
  }

  const subDays=new Set(subs.map(s=>s.day));
  const currentDay=currentDayFor(user.startedAt || Date.now());
  const {longest, current}=computeStreaks(subDays, currentDay);
  const missedDays = getMissedDays(subDays, currentDay);
  if (!user.trackIds || !user.trackIds.length) {
    user.trackIds = [user.trackId || "webdev"];
    user.activeTrackId = user.activeTrackId || user.trackId || "webdev";
  }
  return {
    id: user._id, name:user.name, handle:user.handle, college:user.college, bio:user.bio,
    track: trackOf(user.activeTrackId || user.trackId), trackId: user.trackId, trackIds: user.trackIds, activeTrackId: user.activeTrackId,
    tracks: user.trackIds.map(id=>trackOf(id)),
    githubUrl:user.githubUrl, linkedinUrl:user.linkedinUrl, avatarUrl: user.avatarUrl || "",
    startedAt:user.startedAt || new Date(), currentDay, completed: subs.length, currentStreak: current, longestStreak: longest,
    percent: Math.round(subs.length/60*100), emptyProfile: !user.college && !user.bio,
    ratingAvg:user.ratingAvg||5.0, ratingCount:user.ratingCount||1,
    reminderEnabled:user.reminderEnabled||false, reminderTime:user.reminderTime||"21:00",
    missedDays, missedCount: missedDays.length, totalMissed: missedDays.length
  };
}
async function getPerformance(userId, isMock){
  if (isMock || String(userId)==="000000000000000000000001") {
    const set=new Set(mockSubmissions.map(s=>s.day));
    const pts=[]; let cum=0;
    for(let d=1; d<=60; d++){ if(set.has(d)) cum++; pts.push({day:d, cumulative:cum, completed:set.has(d), missed: d < currentDayFor(MOCK_USER.startedAt) && !set.has(d)});}
    return pts;
  }
  let subs = [];
  let userStart = Date.now();
  if (mongoose.connection.readyState === 1) {
    try {
      const user = await User.findById(userId);
      if (user) userStart = user.startedAt;
      subs = await Submission.find({user:userId});
    } catch {}
  } else {
    subs = mockSubmissions.filter(s => String(s.userId) === String(userId));
  }
  const set=new Set(subs.map(s=>s.day));
  const pts=[]; let cum=0;
  for(let d=1; d<=60; d++){ if(set.has(d)) cum++; pts.push({day:d, cumulative:cum, completed:set.has(d), missed: d < currentDayFor(userStart) && !set.has(d)});}
  return pts;
}

export async function updateProfile(req,res){
  if (req.user?.isMock) {
    const {name,college,bio,trackId,trackIds,activeTrackId,githubUrl,linkedinUrl}=req.body;
    if(typeof name==="string" && name.trim().length>=2) MOCK_USER.name=name.trim();
    if(typeof college==="string") MOCK_USER.college=college.trim().slice(0,80);
    if(typeof bio==="string") MOCK_USER.bio=bio.trim().slice(0,200);
    if (Array.isArray(trackIds) && trackIds.length) {
      const filtered = [...new Set(trackIds.filter(id=>["webdev","dsa","ai","mobile"].includes(id)))];
      if (filtered.length) { MOCK_USER.trackIds = filtered; MOCK_USER.trackId = filtered[0]; if (!filtered.includes(MOCK_USER.activeTrackId)) MOCK_USER.activeTrackId = filtered[0]; }
    }
    if (typeof activeTrackId==="string" && MOCK_USER.trackIds.includes(activeTrackId)) MOCK_USER.activeTrackId = activeTrackId;
    if(typeof githubUrl==="string") MOCK_USER.githubUrl=githubUrl.trim();
    if(typeof linkedinUrl==="string") MOCK_USER.linkedinUrl=linkedinUrl.trim();
    const profile = await buildProfile(MOCK_USER);
    return res.json({ok:true, user:profile});
  }
  const u=req.user;
  const {name,college,bio,trackId,trackIds,activeTrackId,githubUrl,linkedinUrl}=req.body;
  if(typeof name==="string" && name.trim().length>=2) u.name=name.trim();
  if(typeof college==="string") u.college=college.trim().slice(0,80);
  if(typeof bio==="string") u.bio=bio.trim().slice(0,200);
  if (Array.isArray(trackIds) && trackIds.length) {
    const filtered = [...new Set(trackIds.filter(id=>["webdev","dsa","ai","mobile"].includes(id)))];
    if (filtered.length) {
      u.trackIds = filtered;
      u.trackId = filtered[0];
      if (!filtered.includes(u.activeTrackId)) u.activeTrackId = filtered[0];
    }
  } else if (typeof trackId==="string" && ["webdev","dsa","ai","mobile"].includes(trackId)) {
    if (!u.trackIds.includes(trackId)) u.trackIds.push(trackId);
    u.trackId = trackId;
  }
  if (typeof activeTrackId==="string" && u.trackIds.includes(activeTrackId)) {
    u.activeTrackId = activeTrackId;
  }
  if(typeof githubUrl==="string") u.githubUrl=githubUrl.trim();
  if(typeof linkedinUrl==="string") u.linkedinUrl=linkedinUrl.trim();
  await u.save();
  const profile=await buildProfile(u);
  res.json({ok:true, user:profile});
}

export async function setActiveTrack(req,res){
  if (req.user?.isMock) {
    const { trackId } = req.body;
    if (!trackId || !["webdev","dsa","ai","mobile"].includes(trackId)) return res.status(400).json({error:"Invalid track"});
    if (!MOCK_USER.trackIds.includes(trackId)) return res.status(400).json({error:"You haven't selected this track. Add it in profile first."});
    MOCK_USER.activeTrackId = trackId;
    MOCK_USER.trackId = trackId;
    const profile = await buildProfile(MOCK_USER);
    return res.json({ok:true, user:profile});
  }
  const { trackId } = req.body;
  if (!trackId || !["webdev","dsa","ai","mobile"].includes(trackId)) return res.status(400).json({error:"Invalid track"});
  if (!req.user.trackIds.includes(trackId)) return res.status(400).json({error:"You haven't selected this track. Add it in profile first."});
  req.user.activeTrackId = trackId;
  req.user.trackId = trackId;
  await req.user.save();
  const profile = await buildProfile(req.user);
  res.json({ok:true, user:profile});
}

export async function community(req,res){
  if (req.user?.isMock) {
    const mockPeople = [
      { id:"1", name:"Rohit Kumar", handle:"rohit.builds", college:"IIT Bombay", bio:"Building a study-planner app.", track: trackOf("webdev"), trackId:"webdev", trackIds:["webdev"], activeTrackId:"webdev", githubUrl:"https://github.com/rohit", linkedinUrl:"https://linkedin.com/in/rohit", startedAt: new Date(Date.now()-25*86400000), currentDay:1, completed:0, currentStreak:0, longestStreak:0, percent:0, ratingAvg:4.8, ratingCount:12, rank:1 },
      { id:"2", name:"Meera Patel", handle:"meera.ml", college:"BITS Pilani", bio:"Training a tiny recommender.", track: trackOf("ai"), trackId:"ai", trackIds:["ai"], activeTrackId:"ai", githubUrl:"https://github.com/meera", linkedinUrl:"https://linkedin.com/in/meera", startedAt: new Date(Date.now()-25*86400000), currentDay:1, completed:0, currentStreak:0, longestStreak:0, percent:0, ratingAvg:4.5, ratingCount:9, rank:2 },
      { id:"mock", name:"Ananya Sharma (You)", handle:"ananya.builds", college:"VIT Vellore", bio:"Building daily 🚀", track: trackOf(MOCK_USER.activeTrackId), trackId:MOCK_USER.trackId, trackIds:MOCK_USER.trackIds, activeTrackId:MOCK_USER.activeTrackId, githubUrl:"https://github.com/ananya.builds", linkedinUrl:"https://linkedin.com/in/ananya", startedAt: MOCK_USER.startedAt, currentDay: currentDayFor(MOCK_USER.startedAt), completed: mockSubmissions.length, currentStreak: 0, longestStreak: 0, percent: Math.round(mockSubmissions.length/60*100), ratingAvg:4.6, ratingCount:23, rank:3 },
    ];
    // update mock streak for display
    const subDays=new Set(mockSubmissions.map(s=>s.day));
    const curDay=currentDayFor(MOCK_USER.startedAt);
    const {longest, current}=computeStreaks(subDays, curDay);
    mockPeople[2].currentStreak=current; mockPeople[2].longestStreak=longest; mockPeople[2].completed=mockSubmissions.length;
    return res.json({people: mockPeople, meId: MOCK_USER._id, colleges: ["VIT Vellore","IIT Bombay","BITS Pilani","NIT Trichy"]});
  }
  const {track, college, sort="completed"} = req.query;
  let users=await User.find().sort({createdAt:-1});
  if(track) users=users.filter(u=> (u.trackIds||[u.trackId]).includes(track));
  if(college) { const c=college.toLowerCase(); users=users.filter(u=>u.college.toLowerCase().includes(c)); }
  const profiles=await Promise.all(users.map(u=>buildProfile(u)));
  if(sort==="rating") profiles.sort((a,b)=>b.ratingAvg-a.ratingAvg||b.completed-a.completed);
  else if(sort==="streak") profiles.sort((a,b)=>b.currentStreak-a.currentStreak||b.completed-a.completed);
  else profiles.sort((a,b)=>b.completed-a.completed||b.currentStreak-a.currentStreak);
  const ranked=profiles.map((p,i)=>({...p, rank:i+1}));
  const colleges=[...new Set((await User.find()).map(u=>u.college).filter(Boolean))].sort();
  res.json({people: ranked, meId: req.user._id, colleges});
}

export async function publicProfile(req,res){
  if (req.user?.isMock && req.params.handle==="ananya.builds") {
    const profile=await buildProfile(MOCK_USER);
    const tasks=getTasksForTrack(profile.activeTrackId || profile.trackId);
    const currentDay=currentDayFor(MOCK_USER.startedAt);
    const subMap=new Map(mockSubmissions.map(s=>[s.day,s]));
    const challenge=tasks.slice(0,60).map((t,i)=>{
      const d=i+1;
      const sub=subMap.get(d);
      let status="locked";
      if(sub) status="completed"; else if(d===1) status="today"; else if(d<currentDay) status="missed"; else status="locked";
      // For Day 1 start, only Day 1 is today, rest locked; mock has no missed initially
      if(d===1 && !sub) status="today";
      else if(sub) status="completed";
      else if(d < currentDay && !sub) status="missed";
      return {day:d, title:`Day ${d}: ${t.title}`, brief:t.brief, goal:t.goal, steps:t.steps, estimateMins:t.mins, status, difficulty:t.difficulty};
    });
    return res.json({profile, challenge, myStars: null, performance: await getPerformance(MOCK_USER._id, true)});
  }
  const user=await User.findOne({handle:req.params.handle});
  if(!user) return res.status(404).json({error:"User not found"});
  const profile=await buildProfile(user);
  const subs=await Submission.find({user:user._id});
  const tasks=getTasksForTrack(user.activeTrackId || user.trackId);
  const subMap=new Map(subs.map(s=>[s.day,s]));
  const currentDay=currentDayFor(user.startedAt);
  const challenge=tasks.slice(0,60).map((t,i)=>{
    const d=i+1; const sub=subMap.get(d);
    let status="locked";
    if(sub) status="completed"; else if(d<currentDay) status="missed"; else if(d===currentDay) status="today";
    return {day:d, title:`Day ${d}: ${t.title}`, brief:t.brief, goal:t.goal, steps:t.steps, estimateMins:t.mins, status, difficulty:t.difficulty};
  });
  const myRating=await Rating.findOne({fromUser:req.user._id, toUser:user._id});
  const performance=await getPerformance(user._id);
  res.json({profile, challenge, myStars: myRating?.stars||null, performance});
}

export async function rateUserHandler(req,res){
  if (req.user?.isMock) {
    return res.json({avg: 4.7, count: 24});
  }
  const target=await User.findOne({handle:req.params.handle});
  if(!target) return res.status(404).json({error:"User not found"});
  if(String(target._id)===String(req.user._id)) return res.status(400).json({error:"Cannot rate yourself"});
  const stars=Number(req.body.stars);
  if(!stars || stars<1 || stars>5) return res.status(422).json({error:"Stars must be 1-5"});
  let r=await Rating.findOne({fromUser:req.user._id, toUser:target._id});
  if(r){ r.stars=stars; await r.save(); } else { r=await Rating.create({fromUser:req.user._id, toUser:target._id, stars}); }
  const all=await Rating.find({toUser:target._id});
  const avg=all.length? all.reduce((a,x)=>a+x.stars,0)/all.length :0;
  target.ratingAvg=avg; target.ratingCount=all.length; await target.save();
  res.json({avg, count:all.length});
}

export async function myPerformance(req,res){
  if (req.user?.isMock) {
    const pts=await getPerformance(MOCK_USER._id, true);
    return res.json({performance: pts});
  }
  const pts=await getPerformance(req.user._id);
  res.json({performance: pts});
}

export async function myStreak(req,res){
  if (req.user?.isMock) {
    const subs=mockSubmissions;
    const subDays=new Set(subs.map(s=>s.day));
    const currentDay=currentDayFor(MOCK_USER.startedAt);
    const missedDays=[]; for(let d=1; d<currentDay; d++){ if(!subDays.has(d)) missedDays.push(d); }
    const {longest, current}=computeStreaks(subDays, currentDay);
    const tasks=getTasksForTrack(MOCK_USER.activeTrackId);
    const missedDetails=missedDays.map(d=>{ const t=tasks[d-1]; return {day:d, title: t ? t.title : `Day ${d}`, difficulty: t?.difficulty || "Medium"}; });
    return res.json({
      currentStreak: current, longestStreak: longest, currentDay,
      missedDays, missedDetails, missedCount: missedDays.length,
      completed: subs.length, percent: Math.round(subs.length/60*100)
    });
  }
  const subs=await Submission.find({user:req.user._id});
  const subDays=new Set(subs.map(s=>s.day));
  const currentDay=currentDayFor(req.user.startedAt);
  const missedDays=[]; for(let d=1; d<currentDay; d++){ if(!subDays.has(d)) missedDays.push(d); }
  const {longest, current}=computeStreaks(subDays, currentDay);
  const tasks=getTasksForTrack(req.user.activeTrackId || req.user.trackId);
  const missedDetails=missedDays.map(d=>{
    const t=tasks[d-1];
    return {day:d, title: t ? t.title : `Day ${d}`, difficulty: t?.difficulty || "Medium"};
  });
  res.json({
    currentStreak: current, longestStreak: longest, currentDay,
    missedDays, missedDetails, missedCount: missedDays.length,
    completed: subs.length, percent: Math.round(subs.length/60*100)
  });
}

export async function updateReminder(req,res){
  if (req.user?.isMock) {
    const { enabled, time } = req.body;
    if(typeof enabled==="boolean") MOCK_USER.reminderEnabled=enabled;
    if(typeof time==="string" && /^\d{2}:\d{2}$/.test(time)) MOCK_USER.reminderTime=time;
    return res.json({ok:true, reminderEnabled:MOCK_USER.reminderEnabled, reminderTime:MOCK_USER.reminderTime});
  }
  const u=req.user;
  if(typeof req.body.enabled==="boolean") u.reminderEnabled=req.body.enabled;
  if(typeof req.body.time==="string" && /^\d{2}:\d{2}$/.test(req.body.time)) u.reminderTime=req.body.time;
  await u.save();
  res.json({ok:true, reminderEnabled:u.reminderEnabled, reminderTime:u.reminderTime});
}

export async function uploadAvatar(req,res){
  const { avatarUrl } = req.body;
  if(!avatarUrl || typeof avatarUrl!=="string") return res.status(400).json({error:"No image provided"});
  if(avatarUrl.length > 500000) return res.status(400).json({error:"Image too large (max 400KB). Compress it."});
  if(!avatarUrl.startsWith("data:image/") && !avatarUrl.startsWith("http")) return res.status(400).json({error:"Invalid image format"});
  if (req.user?.isMock) {
    MOCK_USER.avatarUrl = avatarUrl;
    return res.json({ ok:true, avatarUrl });
  }
  req.user.avatarUrl = avatarUrl;
  await req.user.save();
  res.json({ ok:true, avatarUrl });
}

export { buildProfile, getPerformance, currentDayFor };
