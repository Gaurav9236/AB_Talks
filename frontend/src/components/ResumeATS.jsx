import { useState, useRef, useEffect } from "react";
import { api } from "../services/api";

export default function ResumeATS({initial}){
  const [mode,setMode]=useState("upload");
  const [resume,setResume]=useState(initial||null);
  const [text,setText]=useState(initial?.content||"");
  const [dragOver,setDragOver]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const fileRef=useRef(null);
  const [form,setForm]=useState({name:"", email:"", phone:"", linkedin:"", github:"", college:"", course:"", summary:"", skills:"", projects:"", experience:"", education:""});

  useEffect(()=>{
    api.me().then(({user})=>{
      if(user) setForm(f=>({...f, name:user.name||f.name, email:user.email||f.email, college:user.college||f.college, linkedin:user.linkedinUrl||f.linkedin, github:user.githubUrl||f.github}));
    }).catch(()=>{});
    if(initial?.content) setText(initial.content);
  },[]);

  function buildResumeText(){
    const parts=[];
    if(form.name) parts.push(form.name);
    const contact=[form.email, form.phone, form.linkedin, form.github].filter(Boolean).join(" | ");
    if(contact) parts.push(contact);
    parts.push("");
    if(form.college||form.course) parts.push(`Education\n${form.college} ${form.course}`.trim());
    if(form.summary) parts.push(`\nSummary\n${form.summary}`);
    if(form.skills) parts.push(`\nSkills\n${form.skills}`);
    if(form.projects) parts.push(`\nProjects\n${form.projects}`);
    if(form.experience) parts.push(`\nExperience\n${form.experience}`);
    if(form.education) parts.push(`\nEducation Details\n${form.education}`);
    if(!form.skills) parts.push(`\nSkills\nJavaScript, React, Node.js, DSA`);
    let out=parts.join("\n");
    if(out.length<200) out+=`\n\nAdditional: Built 60-day challenge projects at ABTalks.`;
    return out;
  }

  async function analyze(t){
    if(!t||t.length<50){ setError("Paste at least 50 characters"); return; }
    setLoading(true); setError("");
    try{
      const data=await api.resumeAnalyze({content:t});
      setResume({atsScore: data.atsScore, breakdown: data.breakdown, fileName:"Preview", content:t});
    } catch(e){ setError(e.response?.data?.error||e.message); }
    finally{ setLoading(false); }
  }
  async function upload(){
    const content=mode==="build"? buildResumeText() : text;
    if(!content||content.length<50){ setError(mode==="build"?"Fill at least Name, Email, Skills":"Paste resume text first"); return; }
    setLoading(true); setError("");
    try{
      const data=await api.resumeUpload({fileName: mode==="build"?`${form.name||"resume"}.txt`:(resume?.fileName||"resume.txt"), content, fileSize:content.length});
      setResume(data.resume);
      setText(content);
    } catch(e){ setError(e.response?.data?.error||e.message); }
    finally{ setLoading(false); }
  }
  function handleFile(f){
    const reader=new FileReader();
    reader.onload=()=>{
      const t=String(reader.result||"");
      setText(t);
      setResume(r=>({...r, fileName:f.name, fileSize:f.size}));
      const em=t.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      if(em) setForm(prev=>({...prev, email:em[0]}));
      if(t.length>50) analyze(t);
    };
    if(f.type.includes("text")||f.name.endsWith(".txt")) reader.readAsText(f);
    else { reader.readAsText(f); setTimeout(()=>{ if(!text) setError("PDF detected — please paste text below or use Build mode."); },500); }
  }

  const score=resume?.atsScore??0;
  const breakdown=resume?.breakdown;
  const color=score>=80?"linear-gradient(90deg,#10b981,#059669)": score>=60?"linear-gradient(90deg,#f59e0b,#f97316)": score>=40?"linear-gradient(90deg,#f97316,#ef4444)":"linear-gradient(90deg,#ef4444,#dc2626)";
  const barColor=score>=80?"#10b981": score>=60?"#f59e0b": score>=40?"#f97316":"#ef4444";
  const fieldCls={width:"100%", marginTop:4, padding:"10px 12px", borderRadius:12, background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", outline:"none"};

  return (
    <div style={{display:"flex", flexDirection:"column", gap:16}}>
      <div style={{display:"flex", background:"rgba(0,0,0,0.3)", padding:4, borderRadius:999, border:"1px solid rgba(255,255,255,0.05)"}}>
        <button onClick={()=>setMode("upload")} style={{flex:1, padding:8, borderRadius:999, background: mode==="upload"?"#ffcf4a":"transparent", color: mode==="upload"?"#000":"#a1a1aa", border:"none", fontWeight:600}}>📎 Upload</button>
        <button onClick={()=>setMode("build")} style={{flex:1, padding:8, borderRadius:999, background: mode==="build"?"#ffcf4a":"transparent", color: mode==="build"?"#000":"#a1a1aa", border:"none", fontWeight:600}}>✨ Build Resume</button>
      </div>

      {mode==="upload" ? (
        <>
          <div onDragOver={e=>{e.preventDefault(); setDragOver(true)}} onDragLeave={()=>setDragOver(false)} onDrop={e=>{e.preventDefault(); setDragOver(false); const f=e.dataTransfer.files[0]; if(f) handleFile(f);}} onClick={()=>fileRef.current?.click()} style={{padding:24, borderRadius:20, border: dragOver?"2px dashed #ffcf4a":"2px dashed rgba(255,255,255,0.1)", background: dragOver?"rgba(255,176,32,0.05)":"rgba(255,255,255,0.035)", textAlign:"center", cursor:"pointer"}}>
            <div style={{fontSize:28}}>📄</div>
            <div style={{fontWeight:600, marginTop:8}}>Drop resume here or tap to upload</div>
            <div style={{fontSize:12, color:"#71717a", marginTop:4}}>PDF, DOCX, TXT — max 5MB · auto-fills builder</div>
            {resume?.fileName && <div style={{marginTop:12, display:"inline-flex", gap:8, background:"rgba(255,255,255,0.1)", padding:"6px 12px", borderRadius:999, fontSize:12}}>📎 {resume.fileName}</div>}
            <input ref={fileRef} type="file" accept=".pdf,.txt,.docx" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0]; if(f) handleFile(f)}}/>
          </div>
          <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
            <label style={{fontSize:14, fontWeight:600}}>Or paste resume text</label>
            <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Paste full resume text for ATS analysis..." style={{width:"100%", height:120, marginTop:8, padding:12, borderRadius:12, background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", resize:"none"}}/>
            <div style={{display:"flex", gap:8, marginTop:12}}>
              <button onClick={()=>analyze(text)} disabled={loading} style={{flex:1, padding:12, borderRadius:12, background:"rgba(255,255,255,0.1)", color:"#fff", border:"1px solid rgba(255,255,255,0.1)", opacity: loading?0.4:1}}>🔍 Quick Check</button>
              <button onClick={upload} disabled={loading} style={{flex:1, padding:12, borderRadius:12, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)", color:"#000", fontWeight:600, border:"none", opacity: loading?0.4:1}}>{loading?"Saving…":"💾 Save & Score"}</button>
            </div>
            {error && <div style={{marginTop:12, padding:10, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:12, fontSize:12, color:"#fca5a5"}}>{error}</div>}
          </div>
        </>
      ) : (
        <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16, display:"flex", flexDirection:"column", gap:12}}>
          <div style={{fontWeight:600}}>Build your resume — no extra filling if you uploaded</div>
          <p style={{fontSize:12, color:"#71717a"}}>Fill once, we generate a clean ATS-friendly resume and score it.</p>
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
            <div><label style={{fontSize:12, color:"#a1a1aa"}}>Full Name</label><input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder="Gaurav" style={fieldCls}/></div>
            <div><label style={{fontSize:12, color:"#a1a1aa"}}>Phone</label><input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="+91 98xxxxxx10" style={fieldCls}/></div>
          </div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>Email</label><input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="you@college.edu" style={fieldCls}/></div>
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
            <div><label style={{fontSize:12, color:"#a1a1aa"}}>LinkedIn</label><input value={form.linkedin} onChange={e=>setForm({...form, linkedin:e.target.value})} placeholder="linkedin.com/in/you" style={fieldCls}/></div>
            <div><label style={{fontSize:12, color:"#a1a1aa"}}>GitHub</label><input value={form.github} onChange={e=>setForm({...form, github:e.target.value})} placeholder="github.com/you" style={fieldCls}/></div>
          </div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>College & Course</label><input value={form.college} onChange={e=>setForm({...form, college:e.target.value})} placeholder="ABES, B.Tech CSE 3rd year" style={fieldCls}/></div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>Summary</label><textarea value={form.summary} onChange={e=>setForm({...form, summary:e.target.value})} placeholder="3rd year CSE, passionate about web dev & DSA..." style={{...fieldCls, height:60, resize:"none"}}/></div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>Skills</label><input value={form.skills} onChange={e=>setForm({...form, skills:e.target.value})} placeholder="JavaScript, React, Node, MongoDB, DSA" style={fieldCls}/></div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>Projects</label><textarea value={form.projects} onChange={e=>setForm({...form, projects:e.target.value})} placeholder="ABTalks 60-day challenge — Built todo + dashboard..." style={{...fieldCls, height:60, resize:"none"}}/></div>
          <div><label style={{fontSize:12, color:"#a1a1aa"}}>Experience</label><textarea value={form.experience} onChange={e=>setForm({...form, experience:e.target.value})} placeholder="Intern at XYZ, built..." style={{...fieldCls, height:60, resize:"none"}}/></div>
          <div style={{display:"flex", gap:8, marginTop:8}}>
            <button onClick={()=>{ const txt=buildResumeText(); setText(txt); analyze(txt); setMode("upload"); }} disabled={loading} style={{flex:1, padding:12, borderRadius:12, background:"rgba(255,255,255,0.1)", color:"#fff", border:"1px solid rgba(255,255,255,0.1)"}}>👁 Preview ATS</button>
            <button onClick={upload} disabled={loading} style={{flex:1, padding:12, borderRadius:12, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)", color:"#000", fontWeight:600, border:"none"}}>{loading?"Building…":"✨ Generate & Save"}</button>
          </div>
          {error && <div style={{padding:10, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:12, fontSize:12, color:"#fca5a5"}}>{error}</div>}
        </div>
      )}

      {resume && breakdown && (
        <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
          <div style={{display:"flex", gap:20, alignItems:"center"}}>
            <div style={{position:"relative", width:96, height:96}}>
              <svg width={96} height={96} style={{transform:"rotate(-90deg)"}}>
                <circle cx={48} cy={48} r={42} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8}/>
                <circle cx={48} cy={48} r={42} fill="none" stroke={barColor} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${(score/100)*264} 264`}/>
              </svg>
              <div style={{position:"absolute", inset:0, display:"grid", placeItems:"center"}}>
                <div style={{textAlign:"center"}}><div style={{fontWeight:800, fontSize:22}}>{score}</div><div style={{fontSize:10, color:"#a1a1aa", letterSpacing:1, textTransform:"uppercase"}}>ATS Score</div></div>
              </div>
            </div>
            <div style={{flex:1}}>
              <div style={{display:"inline-flex", padding:"6px 12px", borderRadius:999, background: color, color:"#000", fontSize:12, fontWeight:700}}>{score>=80?"Excellent — Recruiter Ready!": score>=60?"Good — Almost There": score>=40?"Fair — Needs Work":"Low — Major Fixes Needed"}</div>
              <div style={{fontSize:12, color:"#a1a1aa", marginTop:8}}>{score>=80?"Top 10% — keep it!": score>=60?"Fix 2-3 suggestions to hit 80+":"Follow suggestions to boost by 20+ points"}</div>
            </div>
          </div>
          <div style={{marginTop:20, display:"flex", flexDirection:"column", gap:10}}>
            {[
              ["Contact Info", breakdown.contact, 20],
              ["Sections", breakdown.sections, 25],
              ["Keywords", breakdown.keywords, 25],
              ["Formatting", breakdown.formatting, 15],
              ["Impact", breakdown.length, 15],
            ].map(([label,val,max])=>(
              <div key={label} style={{display:"flex", gap:12, alignItems:"center"}}>
                <span style={{width:96, fontSize:12, color:"#a1a1aa"}}>{label}</span>
                <div style={{flex:1, height:8, background:"rgba(255,255,255,0.05)", borderRadius:999, overflow:"hidden"}}>
                  <div style={{height:"100%", width:`${(val/max)*100}%`, background: barColor}}/>
                </div>
                <span style={{width:40, fontSize:12, textAlign:"right"}}>{val}/{max}</span>
              </div>
            ))}
          </div>
          {breakdown.strengths?.length>0 && (
            <div style={{marginTop:16, background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.2)", padding:12, borderRadius:12}}>
              <div style={{fontSize:12, fontWeight:600, color:"#6ee7b7"}}>✓ Strengths</div>
              <ul style={{marginTop:4, fontSize:12, color:"#d4d4d8"}}>{breakdown.strengths.map((s,i)=><li key={i}>• {s}</li>)}</ul>
            </div>
          )}
          {breakdown.suggestions?.length>0 && (
            <div style={{marginTop:12, background:"rgba(245,158,11,0.1)", border:"1px solid rgba(245,158,11,0.2)", padding:12, borderRadius:12}}>
              <div style={{fontSize:12, fontWeight:600, color:"#fcd34d"}}>→ Fix these to improve</div>
              <ul style={{marginTop:4, fontSize:12, color:"#d4d4d8"}}>{breakdown.suggestions.map((s,i)=><li key={i}>• {s}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
