import { useEffect, useState } from "react";
import { api } from "../services/api";
import ResumeATS from "../components/ResumeATS";
import Loader from "../components/Loader";

export default function Resume(){
  const [initial,setInitial]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{ api.resumeGet().then(d=>setInitial(d.resume)).catch(()=>{}).finally(()=>setLoading(false)); },[]);
  if(loading) return <Loader/>;
  return (
    <div>
      <h1 style={{fontSize:24, fontWeight:800}}>📄 Resume & ATS</h1>
      <p style={{color:"#a1a1aa", fontSize:14, marginTop:4}}>Upload, score, and fix — recruiter-ready in minutes.</p>
      <div style={{marginTop:20}}>
        <ResumeATS initial={initial}/>
      </div>
      <div style={{marginTop:20, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:16}}>
        <h3 style={{fontWeight:600, fontSize:14}}>Why ATS matters?</h3>
        <p style={{fontSize:12, color:"#a1a1aa", marginTop:4, lineHeight:"18px"}}>75% of resumes are rejected by ATS before a human sees them. Our engine checks 5 dimensions and gives instant fixes.</p>
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:12}}>
          <div style={{background:"rgba(255,255,255,0.05)", borderRadius:12, padding:12}}><b>Before</b><div style={{color:"#71717a", fontSize:12, marginTop:4}}>42 ATS</div><div style={{color:"#ef4444", fontSize:12}}>Rejected</div></div>
          <div style={{background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.2)", borderRadius:12, padding:12}}><b>After</b><div style={{color:"#d4d4d8", fontSize:12, marginTop:4}}>87 ATS</div><div style={{color:"#10b981", fontSize:12}}>Shortlisted ✓</div></div>
        </div>
      </div>
    </div>
  );
}
