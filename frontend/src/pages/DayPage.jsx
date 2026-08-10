import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader";
import DSASolveBlock from "../components/DSASolveBlock";

export default function DayPage(){
  const {day}=useParams();
  const n=Number(day);
  const {user}=useAuth();
  const [data,setData]=useState(null);
  const [github,setGithub]=useState("");
  const [linkedin,setLinkedin]=useState("");
  const [done,setDone]=useState(false);
  const [err,setErr]=useState("");
  const [loading,setLoading]=useState(false);

  useEffect(()=>{
    api.getDay(n).then(({day})=>{
      setData(day);
      if(day?.proof){ setGithub(day.proof.github||""); setLinkedin(day.proof.linkedin||""); setDone(day.status==="completed"); }
    }).catch(()=>{});
  },[n]);

  if(!data) return <Loader/>;
  const trackIsDSA = user?.track?.id === "dsa" || user?.trackId === "dsa" || user?.activeTrackId === "dsa";
  const locked=data.status==="locked";

  async function submit(){
    setLoading(true); setErr("");
    try{ await api.submitDay(n, {github, linkedin}); setDone(true); }
    catch(e){ setErr(e.response?.data?.errors?.github || e.response?.data?.errors?.linkedin || e.response?.data?.error || "Could not submit."); }
    finally{ setLoading(false); }
  }

  const ghOk=/^https?:\/\/(www\.)?github\.com\/.+/.test(github);
  const liOk=/^https?:\/\/(www\.)?linkedin\.com\/.+/.test(linkedin);
  const ok=ghOk && liOk;

  return (
    <div>
      <div style={{display:"flex", justifyContent:"space-between"}}>
        <Link to="/dashboard" style={{color:"#a1a1aa"}}>← Dashboard</Link>
        <div style={{display:"flex", gap:8}}>
          {n>1 && <Link to={`/day/${n-1}`} style={{width:32,height:32, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.1)", display:"grid", placeItems:"center"}}>‹</Link>}
          {n<60 && <Link to={`/day/${n+1}`} style={{width:32,height:32, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.1)", display:"grid", placeItems:"center"}}>›</Link>}
        </div>
      </div>

      <h1 style={{fontSize:28, fontWeight:800, marginTop:16}}>{data.title}</h1>
      <p style={{fontSize:13, color:"#a1a1aa", marginTop:6}}>⏱ ~{data.estimateMins} min · Day {n} of 60 · {data.status} {data.difficulty?`· ${data.difficulty}`:""}</p>

      {locked ? (
        <div>
          <div className="card" style={{padding:16, marginTop:20, background:"rgba(255,207,74,0.08)", border:"1px solid rgba(255,207,74,0.2)", borderRadius:12, display:"flex", gap:10, alignItems:"center"}}>
            <span style={{fontSize:18}}>🔒</span>
            <div>
              <div style={{fontWeight:600, fontSize:13}}>Preview — unlocks on Day {n}</div>
              <div style={{fontSize:12, color:"#a1a1aa"}}>Complete Day 1 to unlock. Showing task for preview.</div>
            </div>
          </div>
          <div className="card" style={{padding:20, marginTop:16, background:"rgba(255,255,255,0.035)", borderRadius:20, opacity:0.9}}>
            <p style={{fontSize:12, color:"#a1a1aa", letterSpacing:2, textTransform:"uppercase"}}>The Task {trackIsDSA?"— Code Challenge":""}</p>
            <p style={{marginTop:8}}>{data.brief}</p>
            <div style={{marginTop:16, padding:16, borderRadius:14, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.2)"}}>
              <b style={{color:"#ffcf4a"}}>🎯 {trackIsDSA?"Goal":"What to build"}</b>
              <p style={{fontSize:14, marginTop:4}}>{data.goal}</p>
            </div>
            <ol style={{marginTop:16, paddingLeft:18}}>{data.steps?.map((s,i)=><li key={i} style={{color:"#a1a1aa", fontSize:14, marginBottom:6}}>{s}</li>)}</ol>
          </div>
          {trackIsDSA ? (
            <div style={{marginTop:16}}>
              <h2 style={{fontSize:12, color:"#a1a1aa", letterSpacing:2, textTransform:"uppercase", marginBottom:8}}>Solve in editor — Code & Submit (Preview)</h2>
              <DSASolveBlock day={n} />
            </div>
          ) : (
            <div className="card" style={{padding:16, marginTop:16, background:"rgba(255,255,255,0.02)", borderRadius:16, textAlign:"center"}}>
              <div style={{fontSize:13, color:"#a1a1aa"}}>Submit unlocks when this day is Today. Complete Day 1 first 🔥</div>
              <Link to="/day/1" style={{display:"inline-block", marginTop:10, padding:"8px 14px", borderRadius:999, background:"#ffcf4a", color:"#000", fontSize:12, fontWeight:600}}>Go to Day 1 →</Link>
            </div>
          )}
        </div>
      ) : trackIsDSA ? (
        <>
          <div className="card" style={{padding:20, marginTop:20, background:"rgba(255,255,255,0.035)", borderRadius:20}}>
            <p style={{fontSize:12, color:"#a1a1aa", letterSpacing:2, textTransform:"uppercase"}}>The Challenge</p>
            <p style={{marginTop:8}}>{data.brief}</p>
            <div style={{marginTop:16, padding:16, borderRadius:14, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.2)"}}>
              <b style={{color:"#ffcf4a"}}>🎯 Goal</b>
              <p style={{fontSize:14, marginTop:4}}>{data.goal}</p>
            </div>
            <ol style={{marginTop:16, paddingLeft:18}}>{data.steps?.map((s,i)=><li key={i} style={{color:"#a1a1aa", fontSize:14, marginBottom:6}}>{s}</li>)}</ol>
          </div>
          <div style={{marginTop:20}}>
            <h2 style={{fontSize:12, color:"#a1a1aa", letterSpacing:2, textTransform:"uppercase", marginBottom:8}}>Solve in editor — Code & Submit</h2>
            <DSASolveBlock day={n} />
            <p style={{fontSize:12, color:"#52525b", textAlign:"center", marginTop:8}}>Stuck? Tap 🤖 AI — say "answer this question" and it knows this DSA.</p>
          </div>
        </>
      ) : (
        <>
          <div className="card" style={{padding:20, marginTop:20, background:"rgba(255,255,255,0.035)", borderRadius:20}}>
            <p style={{fontSize:12, color:"#a1a1aa", letterSpacing:2, textTransform:"uppercase"}}>The Task</p>
            <p style={{marginTop:8}}>{data.brief}</p>
            <div style={{marginTop:16, padding:16, borderRadius:14, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.2)"}}>
              <b style={{color:"#ffcf4a"}}>🎯 What to build</b>
              <p style={{fontSize:14, marginTop:4}}>{data.goal}</p>
            </div>
            <ol style={{marginTop:16, paddingLeft:18}}>{data.steps?.map((s,i)=><li key={i} style={{color:"#a1a1aa", fontSize:14, marginBottom:6}}>{s}</li>)}</ol>
          </div>

          {done ? (
            <div className="card" style={{padding:24, marginTop:20, textAlign:"center", background:"rgba(132,204,22,0.1)", borderRadius:20}}>
              <div style={{fontSize:32}}>🎉</div>
              <b style={{fontSize:18}}>Day {n} submitted!</b>
              <p style={{color:"#a1a1aa", fontSize:14, marginTop:4}}>Your streak is safe. <Link to="/dashboard" style={{color:"#ffcf4a"}}>Back to dashboard →</Link></p>
              <button style={{marginTop:16, padding:"8px 16px", borderRadius:12, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}} onClick={()=>setDone(false)}>Edit submission</button>
            </div>
          ) : (
            <div className="card" style={{padding:20, marginTop:20, background:"rgba(255,255,255,0.035)", borderRadius:20}}>
              <b>Submit your proof</b>
              <p style={{fontSize:12, color:"#a1a1aa", marginTop:4}}>Two links keep your streak alive tonight.</p>
              <div style={{marginTop:12}}><label style={{fontSize:14}}>💻 GitHub commit / repo</label><input value={github} onChange={e=>setGithub(e.target.value)} placeholder="https://github.com/..." style={{width:"100%", marginTop:6, padding:12, borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}}/></div>
              <div style={{marginTop:12}}><label style={{fontSize:14}}>📣 LinkedIn post</label><input value={linkedin} onChange={e=>setLinkedin(e.target.value)} placeholder="https://linkedin.com/posts/..." style={{width:"100%", marginTop:6, padding:12, borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}}/></div>
              {err && <p style={{color:"#fca5a5", fontSize:13, marginTop:8}}>{err}</p>}
              <button disabled={!ok || loading} onClick={submit} style={{width:"100%", marginTop:16, padding:14, borderRadius:16, background: ok?"linear-gradient(90deg,#ffcf4a,#ff7a18)":"rgba(255,255,255,0.06)", color: ok?"#000":"#52525b", fontWeight:600, border:"none"}}>
                {loading?"Submitting…": ok?`Complete Day ${n} 🔥`:"Add both links to submit"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
