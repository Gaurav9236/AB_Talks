import Resume from "../models/Resume.js";
import { calculateATS } from "../utils/ats.js";

function toPublic(r){
  return { id:r._id, fileName:r.fileName, fileSize:r.fileSize, fileType:r.fileType, content:(r.content||"").slice(0,8000), atsScore:r.atsScore, breakdown: JSON.parse(r.atsDetails||"{}"), createdAt:r.createdAt };
}

export async function uploadResume(req,res){
  const text=(req.body.content||"").trim();
  if(!text || text.length<50) return res.status(422).json({error:"Resume text too short (min 50 chars)"});
  if (req.user?.isMock) {
    const breakdown=calculateATS(text, req.user.trackId||"webdev");
    return res.json({ok:true, resume: { id:"mock", fileName: req.body.fileName||"resume.txt", fileSize:text.length, fileType:"text/plain", content:text.slice(0,8000), atsScore:breakdown.overall, breakdown, createdAt:new Date() }});
  }
  const breakdown=calculateATS(text, req.user.trackId);
  const existing=await Resume.findOne({user:req.user._id});
  if(existing){
    existing.fileName=req.body.fileName||"resume.txt";
    existing.fileSize=req.body.fileSize||text.length;
    existing.fileType=req.body.fileType||"text/plain";
    existing.content=text;
    existing.atsScore=breakdown.overall;
    existing.atsDetails=JSON.stringify(breakdown);
    await existing.save();
    res.json({ok:true, resume: toPublic(existing)});
  } else {
    const created=await Resume.create({user:req.user._id, fileName:req.body.fileName||"resume.txt", fileSize:req.body.fileSize||text.length, fileType:req.body.fileType||"text/plain", content:text, atsScore:breakdown.overall, atsDetails:JSON.stringify(breakdown)});
    res.json({ok:true, resume: toPublic(created)});
  }
}

export async function getMyResume(req,res){
  if (req.user?.isMock) {
    return res.json({resume: null});
  }
  const r=await Resume.findOne({user:req.user._id});
  if(!r) return res.json({resume:null});
  res.json({resume: toPublic(r)});
}

export async function deleteResume(req,res){
  if (req.user?.isMock) return res.json({ok:true});
  await Resume.deleteOne({user:req.user._id});
  res.json({ok:true});
}

export async function analyzeText(req,res){
  const text=(req.body.content||"").trim();
  if(!text || text.length<20) return res.status(422).json({error:"Provide resume text to analyze"});
  const track=req.body.trackId||req.user?.trackId||"webdev";
  const result=calculateATS(text, track);
  res.json({atsScore: result.overall, breakdown: result});
}
