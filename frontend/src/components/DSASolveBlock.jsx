import { useEffect, useState } from "react";
import { api } from "../services/api";
import CodeEditor from "./CodeEditor";

export default function DSASolveBlock({day}){
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    api.dsaGet(day).then(d=>setData(d)).catch(()=>{}).finally(()=>setLoading(false));
  },[day]);
  if(loading) return <div style={{padding:20, color:"#a1a1aa"}}>Loading DSA challenge…</div>;
  if(!data) return null;
  return (
    <div style={{display:"flex", flexDirection:"column", gap:12}}>
      <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
        <div style={{display:"flex", gap:8, alignItems:"center"}}>
          <span style={{fontSize:12, color:"#a1a1aa"}}>DSA · Day {data.day}</span>
          <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: data.difficulty==="Easy"?"rgba(16,185,129,0.1)": data.difficulty==="Medium"?"rgba(245,158,11,0.1)":"rgba(239,68,68,0.1)", color: data.difficulty==="Easy"?"#6ee7b7": data.difficulty==="Medium"?"#fcd34d":"#fca5a5", border:"1px solid rgba(255,255,255,0.1)"}}>{data.difficulty}</span>
          <span style={{fontSize:12, color:"#a1a1aa"}}>{data.topic}</span>
          {data.completed && <span style={{marginLeft:"auto", fontSize:12, background:"#10b981", color:"#000", padding:"4px 8px", borderRadius:999}}>✓ Solved</span>}
        </div>
        <h3 style={{fontWeight:600, marginTop:8}}>{data.title}</h3>
        <p style={{fontSize:14, color:"#d4d4d8", marginTop:4}}>{data.description}</p>
        <div style={{marginTop:12, background:"rgba(255,255,255,0.03)", padding:12, borderRadius:12, fontSize:12, color:"#a1a1aa"}}>
          <div><b style={{color:"#e4e4e7"}}>Example:</b> {data.example}</div>
          <div style={{marginTop:4}}><b style={{color:"#e4e4e7"}}>Constraints:</b> {data.constraints}</div>
        </div>
        <details style={{marginTop:12, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.15)", padding:12, borderRadius:12}}>
          <summary style={{color:"#ffcf4a", fontSize:14, cursor:"pointer"}}>💡 Hint</summary>
          <p style={{fontSize:14, color:"#d4d4d8", marginTop:4}}>{data.hint}</p>
        </details>
      </div>
      <CodeEditor day={day} initialCode={data.savedCode||""} initialLanguage={data.savedLanguage||"javascript"} starterCodes={data.starterCode} testCases={data.testCases} completed={data.completed} onSubmitted={()=>setData({...data, completed:true})} />
    </div>
  );
}
