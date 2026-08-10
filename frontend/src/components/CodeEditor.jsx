import { useState, useEffect } from "react";
import { api } from "../services/api";

const LANGS=[
  {id:"javascript", label:"JavaScript", icon:"🟨"},
  {id:"python", label:"Python", icon:"🐍"},
  {id:"java", label:"Java", icon:"☕"},
  {id:"cpp", label:"C++", icon:"⚙️"},
];

export default function CodeEditor({day, initialCode, initialLanguage="javascript", starterCodes, testCases, completed, onSubmitted}){
  const [language,setLanguage]=useState(initialLanguage);
  const [code,setCode]=useState(initialCode || starterCodes?.[initialLanguage] || "");
  const [running,setRunning]=useState(false);
  const [submitting,setSubmitting]=useState(false);
  const [result,setResult]=useState(null);
  const [activeTab,setActiveTab]=useState("editor");

  useEffect(()=>{ if(starterCodes?.[language] && !initialCode) setCode(starterCodes[language]); },[language]);

  async function run(){
    setRunning(true); setResult(null);
    try{
      const data=await api.dsaRun(day, {code, language});
      setResult(data);
      setActiveTab("tests");
    } catch{ setResult({passed:0,total:3,results:[]}); }
    finally{ setRunning(false); }
  }
  async function submit(){
    setSubmitting(true);
    try{
      const data=await api.dsaSubmit(day, {code, language});
      setResult(data);
      setActiveTab("tests");
      if(data.ok) onSubmitted?.();
    } finally{ setSubmitting(false); }
  }

  return (
    <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, overflow:"hidden"}}>
      <div style={{display:"flex", justifyContent:"space-between", padding:"8px 12px", background:"rgba(0,0,0,0.3)", borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
        <div style={{display:"flex", gap:4}}>
          {LANGS.map(l=>(
            <button key={l.id} onClick={()=>setLanguage(l.id)} style={{padding:"6px 10px", borderRadius:8, fontSize:12, background: language===l.id?"#ffcf4a":"rgba(255,255,255,0.05)", color: language===l.id?"#000":"#a1a1aa", border:"none"}}>{l.icon} {l.label}</button>
          ))}
        </div>
        <div style={{display:"flex", gap:4}}>
          <button onClick={()=>setActiveTab("editor")} style={{padding:"4px 8px", borderRadius:8, fontSize:11, background: activeTab==="editor"?"rgba(255,255,255,0.1)":"transparent", color: activeTab==="editor"?"#fff":"#71717a", border:"none"}}>Code</button>
          <button onClick={()=>setActiveTab("tests")} style={{padding:"4px 8px", borderRadius:8, fontSize:11, background: activeTab==="tests"?"rgba(255,255,255,0.1)":"transparent", color: activeTab==="tests"?"#fff":"#71717a", border:"none"}}>Tests</button>
        </div>
      </div>

      {activeTab==="editor" ? (
        <div style={{position:"relative"}}>
          <textarea value={code} onChange={e=>setCode(e.target.value)} spellCheck={false} placeholder="Write your solution here..." style={{width:"100%", height:220, background:"#0a0a0f", color:"#e4e4e7", fontFamily:"monospace", fontSize:13, padding:12, border:"none", outline:"none", resize:"none", lineHeight:"20px"}}/>
          <div style={{position:"absolute", bottom:8, right:8, fontSize:10, color:"#52525b"}}>{code.length} chars</div>
        </div>
      ) : (
        <div style={{padding:12, background:"#0a0a0f", minHeight:220}}>
          {!result ? <div style={{textAlign:"center", padding:32, color:"#71717a"}}>Run your code to see test results</div> : (
            <div style={{display:"flex", flexDirection:"column", gap:8}}>
              <div style={{padding:12, borderRadius:12, display:"flex", justifyContent:"space-between", background: result.passed>=2?"rgba(16,185,129,0.1)":"rgba(245,158,11,0.1)", border: result.passed>=2?"1px solid rgba(16,185,129,0.2)":"1px solid rgba(245,158,11,0.2)"}}>
                <span style={{fontSize:14, fontWeight:600}}>{result.passed}/{result.total} tests passed</span>
                <span style={{fontSize:12, padding:"4px 8px", borderRadius:999, background: result.passed===result.total?"#10b981": result.passed>=2?"#f59e0b":"#ef4444", color: result.passed===result.total?"#000":"#fff"}}>{result.passed===result.total?"All passed": result.passed>=2?"Good":"Needs work"}</span>
              </div>
              {result.results?.map((r,i)=>(
                <div key={i} style={{padding:10, borderRadius:8, display:"flex", justifyContent:"space-between", background: r.passed?"rgba(255,255,255,0.05)":"rgba(239,68,68,0.1)", border: r.passed?"1px solid rgba(255,255,255,0.05)":"1px solid rgba(239,68,68,0.2)"}}>
                  <div>
                    <div style={{fontSize:13, color:"#e4e4e7"}}>{r.input}</div>
                    <div style={{fontSize:12, color:"#a1a1aa", marginTop:2}}>Expected: {r.expected} · Got: {r.actual}</div>
                  </div>
                  <span style={{color: r.passed?"#10b981":"#ef4444"}}>{r.passed?"✓":"✕"}</span>
                </div>
              ))}
              {result.message && <div style={{fontSize:12, color:"#a1a1aa", marginTop:8}}>{result.message}</div>}
            </div>
          )}
        </div>
      )}

      <div style={{padding:12, display:"flex", gap:8, background:"rgba(0,0,0,0.2)"}}>
        <button onClick={run} disabled={running||!code.trim()} style={{flex:1, padding:10, borderRadius:12, background:"rgba(255,255,255,0.1)", color:"#fff", border:"1px solid rgba(255,255,255,0.1)", opacity: running||!code.trim()?0.4:1}}> {running?"Running…":"▶ Run"} </button>
        <button onClick={submit} disabled={submitting||!code.trim()} style={{flex:1, padding:10, borderRadius:12, background: completed?"#10b981":"linear-gradient(90deg,#ffcf4a,#ff7a18)", color: completed?"#000":"#000", border:"none", fontWeight:600, opacity: submitting||!code.trim()?0.4:1}}> {submitting?"Submitting…": completed?"✓ Submitted":"Submit"} </button>
      </div>
    </div>
  );
}
