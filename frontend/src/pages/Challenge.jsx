import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import CodeEditor from "../components/CodeEditor";

const TRACK_META = {
  webdev: { name:"Web Development", emoji:"🌐", color:"#f59e0b" },
  dsa: { name:"DSA", emoji:"🧩", color:"#d946ef" },
  ai: { name:"AI & ML", emoji:"🤖", color:"#84cc16" },
  mobile: { name:"Mobile", emoji:"📱", color:"#0ea5e9" },
};

function CustomChallengeCard({ track, onCreated }){
  const [topic, setTopic] = useState("");
  const [creating, setCreating] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [msg, setMsg] = useState("");

  async function createCustom(){
    if(!topic.trim() || topic.length<3) return alert("Enter at least 3 chars — e.g., Master System Design");
    setCreating(true);
    setMsg("");
    try{
      // Try AI to refine title/plan
      setAiThinking(true);
      let refinedTitle = topic.trim();
      try{
        const ai = await api.aiChat({ message: `Create a catchy 60-day challenge title for: "${topic}" in track ${track}. Reply only with the title, max 8 words.` });
        if(ai?.reply) refinedTitle = ai.reply.replace(/["\n]/g,"").slice(0,60).trim() || refinedTitle;
      }catch{}
      setAiThinking(false);
      const res = await api.plannerCreate({ title: refinedTitle, description: `AI generated custom 60-day plan for ${topic} — track: ${track}`, trackId: track });
      setMsg("✨ Your custom 60-day planner is ready! Opening...");
      setTimeout(()=> { if(onCreated) onCreated(); else window.location.href="/planner"; }, 800);
    } catch(e){
      setMsg(e.response?.data?.error || "Failed to create. Try again.");
      setAiThinking(false);
    } finally { setCreating(false); setAiThinking(false); }
  }

  return (
    <div style={{marginTop:14, background:"linear-gradient(135deg, rgba(139,92,246,0.10), rgba(255,207,74,0.06))", border:"1px solid rgba(139,92,246,0.2)", borderRadius:16, padding:12}}>
      <div style={{display:"flex", gap:10, alignItems:"center"}}>
        <div style={{width:28,height:28,borderRadius:10, background:"linear-gradient(135deg,#8b5cf6,#ffcf4a)", display:"grid", placeItems:"center", fontSize:14}}>✨</div>
        <div style={{flex:1}}>
          <div style={{fontWeight:700, fontSize:12, display:"flex", gap:6, alignItems:"center"}}>Custom Challenge with AI <span style={{fontSize:9, background:"rgba(139,92,246,0.2)", color:"#c4b5fd", padding:"2px 6px", borderRadius:999}}>AI</span></div>
          <div style={{fontSize:11, color:"#a1a1aa", marginTop:2}}>Kuch aur? AI se 60-day planner banao.</div>
        </div>
      </div>
      <div style={{display:"flex", gap:8, marginTop:12}}>
        <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g., Blockchain in 60 days" style={{flex:1, padding:"8px 10px", borderRadius:10, background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12}} />
        <button onClick={createCustom} disabled={creating || aiThinking || topic.length<3} style={{padding:"8px 12px", borderRadius:10, background: topic.length>=3?"linear-gradient(90deg,#8b5cf6,#ffcf4a)":"rgba(255,255,255,0.06)", color: topic.length>=3?"#fff":"#52525b", fontWeight:700, fontSize:11, border:"none", whiteSpace:"nowrap", opacity: creating?0.7:1}}>
          {aiThinking ? "AI सोच रहा है..." : creating ? "Creating..." : "✨ Generate with AI"}
        </button>
      </div>
      {msg && <div style={{marginTop:8, fontSize:12, color: msg.includes("ready")?"#6ee7b7":"#fca5a5"}}>{msg}</div>}
      <div style={{marginTop:8, display:"flex", gap:8}}>
        <Link to="/planner" style={{fontSize:11, color:"#a1a1aa", textDecoration:"underline"}}>Go to My Planner →</Link>
        <span style={{fontSize:11, color:"#52525b"}}>• 60 days auto-generated, track: {track}</span>
      </div>
    </div>
  );
}

export default function Challenge(){
  const { user } = useAuth();
  const navigate = useNavigate();
  const isGuest = !user;
  const [track, setTrack] = useState(user?.activeTrackId || user?.trackId || "webdev");
  const [qs,setQs]=useState(null);
  const [filter,setFilter]=useState("All");
  const [solveDay,setSolveDay]=useState(null);

  useEffect(()=>{
    if(user){
      setTrack(user.activeTrackId || user.trackId || "webdev");
    }
  },[user]);

  useEffect(()=>{
    async function load(){
      const data = await api.challengeList(track).catch(()=>null);
      if(data) setQs(data.questions || data.challenges);
      else {
        const d = await api.dsaList().catch(()=>({questions:[]}));
        setQs(d.questions);
      }
    }
    load();
  },[track]);

  if(!qs) return <div style={{padding:20, color:"#a1a1aa"}}>Loading Challenge 60…</div>;
  const filtered=filter==="All"?qs:qs.filter(q=>q.difficulty===filter);
  const todayQ=qs.find(q=>q.isToday)||qs.find(q=>!q.completed);
  const done=qs.filter(q=>q.completed).length;
  const meta=TRACK_META[track] || TRACK_META.webdev;
  const isDSA = track==="dsa";

  async function switchTrack(newTrack){
    setTrack(newTrack);
    if (!isGuest) {
      try{ await api.setActiveTrack(newTrack); }catch{}
      const data = await api.challengeList(newTrack).catch(()=>null);
      if(data) setQs(data.questions);
    } else {
      const data = await api.challengeList(newTrack).catch(()=>null);
      if(data) setQs(data.questions);
    }
  }

  function handleSolve(day){
    if (isGuest) {
      // keep viewing but will show login prompt in editor
      setSolveDay(day);
    } else {
      setSolveDay(day);
    }
  }

  return (
    <div>
      {isGuest && (
        <div style={{marginBottom:12, padding:12, borderRadius:12, background:"rgba(255,207,74,0.12)", border:"1px solid rgba(255,207,74,0.3)", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <div style={{fontWeight:600, fontSize:13}}>Browsing as guest</div>
            <div style={{fontSize:12, color:"#a1a1aa"}}>View all 60 questions like LeetCode — login to solve & track streak</div>
          </div>
          <Link to="/login" style={{padding:"8px 14px", borderRadius:999, background:"#ffcf4a", color:"#000", fontWeight:700, fontSize:12}}>Login to Solve</Link>
        </div>
      )}
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8}}>
        <h1 style={{fontSize:24, fontWeight:800, display:"flex", gap:8, alignItems:"center"}}><span>{meta.emoji}</span> Challenge 60 <span style={{fontSize:12, padding:"4px 8px", borderRadius:999, background:"rgba(255,207,74,0.15)", color:"#ffcf4a"}}>{meta.name}</span></h1>
        <span style={{fontSize:12, padding:"6px 12px", borderRadius:999, background:"rgba(132,204,22,0.1)", border:"1px solid rgba(132,204,22,0.2)", color:"#a3e635"}}>{isGuest ? "60 Qs" : `${done}/60`}</span>
      </div>
      <div style={{display:"flex", gap:6, marginTop:12, overflowX:"auto", paddingBottom:4}}>
        {Object.keys(TRACK_META).map(id=>{
          const t=TRACK_META[id];
          const active=track===id;
          const owned = isGuest ? true : user?.trackIds?.includes(id);
          return (
            <button key={id} onClick={()=> switchTrack(id)} style={{padding:"6px 12px", borderRadius:999, fontSize:12, border: active?"1px solid #ffcf4a":"1px solid rgba(255,255,255,0.1)", background: active?"#ffcf4a": "rgba(255,255,255,0.05)", color: active?"#000": owned?"#e4e4e7":"#52525b", whiteSpace:"nowrap"}}>
              {t.emoji} {t.name.split(" ")[0]}
            </button>
          );
        })}
      </div>
      <p style={{color:"#a1a1aa", fontSize:13, marginTop:8}}>60 unique challenges for <b style={{color:"#e4e4e7"}}>{meta.name}</b> — Easy → Hard. {isGuest ? "Login to code & submit." : isDSA ? "Solve, run & submit code." : "Build & submit proof."}</p>
      {!isGuest && (
        <div style={{height:8, background:"rgba(255,255,255,0.05)", borderRadius:999, marginTop:12, overflow:"hidden"}}>
          <div style={{height:"100%", width:`${Math.round(done/60*100)}%`, background: `linear-gradient(90deg, ${meta.color}, #ff7a18)`}}/>
        </div>
      )}

      {/* Custom AI Challenge — inside 60 Days Challenge */}
      <CustomChallengeCard track={track} onCreated={()=> window.location.href="/planner"} />

      {todayQ && solveDay!==todayQ.day && (
        <div style={{marginTop:20, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,176,32,0.2)", borderRadius:20, padding:16}}>
          <div style={{display:"flex", gap:8, alignItems:"center"}}>
            <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background:"#ffcf4a", color:"#000", fontWeight:700}}>Today</span>
            <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: todayQ.difficulty==="Easy"?"rgba(16,185,129,0.1)": todayQ.difficulty==="Medium"?"rgba(245,158,11,0.1)":"rgba(239,68,68,0.1)", color: todayQ.difficulty==="Easy"?"#6ee7b7": todayQ.difficulty==="Medium"?"#fcd34d":"#fca5a5"}}>{todayQ.difficulty}</span>
            <span style={{fontSize:12, color:"#71717a"}}>{todayQ.topic || todayQ.difficulty}</span>
          </div>
          <h3 style={{fontWeight:600, marginTop:8}}>{todayQ.title}</h3>
          <p style={{fontSize:14, color:"#a1a1aa", marginTop:4}}>{(todayQ.description||todayQ.brief||"").slice(0,140)}...</p>
          <button onClick={()=>handleSolve(todayQ.day)} style={{width:"100%", marginTop:12, padding:12, borderRadius:12, background: isDSA ? "linear-gradient(90deg,#ffcf4a,#ff7a18)" : "linear-gradient(90deg,#f59e0b,#ff7a18)", color:"#000", fontWeight:600, border:"none"}}>{isGuest ? "🔒 Login to Solve" : isDSA ? "▶ Solve Now — Code Editor" : "▶ View Task & Submit Proof"}</button>
        </div>
      )}

      {solveDay ? (
        <div style={{marginTop:20}}>
          <button onClick={()=>setSolveDay(null)} style={{color:"#a1a1aa", background:"none", border:"none", fontSize:12, marginBottom:12}}>← Back to list</button>
          {(()=>{
            const q=qs.find(x=>x.day===solveDay);
            if(!q) return null;
            return (
              <div>
                <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16, marginBottom:12}}>
                  <div style={{fontSize:12, color:"#71717a"}}>{meta.emoji} {meta.name} · Day {q.day} · {q.difficulty}</div>
                  <h2 style={{fontSize:20, fontWeight:700, marginTop:4}}>{q.title}</h2>
                  <p style={{fontSize:14, color:"#d4d4d8", marginTop:8}}>{q.description||q.brief}</p>
                  <div style={{marginTop:12, background:"rgba(255,255,255,0.03)", padding:12, borderRadius:12, fontSize:12, color:"#a1a1aa"}}>
                    <div><b style={{color:"#e4e4e7"}}>Goal:</b> {q.goal||q.example}</div>
                  </div>
                  {q.hint && <details style={{marginTop:12, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.15)", padding:12, borderRadius:12}}><summary style={{color:"#ffcf4a", fontSize:14, cursor:"pointer"}}>💡 Hint</summary><p style={{fontSize:14, color:"#d4d4d8", marginTop:4}}>{q.hint}</p></details>}
                </div>
                {isGuest ? (
                  <div style={{padding:16, borderRadius:12, background:"rgba(255,207,74,0.1)", border:"1px solid rgba(255,207,74,0.2)", textAlign:"center"}}>
                    <div style={{fontWeight:600}}>Login required to code</div>
                    <p style={{fontSize:13, color:"#a1a1aa", marginTop:4}}>View like LeetCode is free — login to run, submit & track streak</p>
                    <Link to="/login" style={{display:"inline-block", marginTop:12, padding:"10px 18px", borderRadius:999, background:"#ffcf4a", color:"#000", fontWeight:700}}>Login / Register</Link>
                  </div>
                ) : isDSA ? (
                  <CodeEditor day={q.day} initialCode={q.savedCode||""} initialLanguage={q.savedLanguage} starterCodes={q.starterCode} testCases={q.testCases} completed={q.completed} onSubmitted={()=> setQs(qs.map(x=>x.day===q.day?{...x, completed:true}:x))} />
                ) : (
                  <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
                    <h3 style={{fontWeight:600}}>Submit your proof</h3>
                    <p style={{fontSize:12, color:"#a1a1aa", marginTop:4}}>Build this, push to GitHub and post on LinkedIn.</p>
                    <div style={{marginTop:12, padding:12, borderRadius:12, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.2)"}}>
                      <b style={{color:"#ffcf4a"}}>🎯 What to build</b>
                      <p style={{fontSize:14, marginTop:4}}>{q.goal}</p>
                    </div>
                    <ol style={{marginTop:12, paddingLeft:18, fontSize:14, color:"#a1a1aa"}}>
                      {(q.steps||[]).map((s,i)=><li key={i} style={{marginBottom:4}}>{s}</li>)}
                    </ol>
                    <Link to={`/day/${q.day}`} style={{display:"block", marginTop:12, textAlign:"center", padding:12, borderRadius:12, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)", color:"#000", fontWeight:600}}>Go to Day {q.day} to submit →</Link>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ) : (
        <>
          <div style={{display:"flex", gap:8, marginTop:20, overflowX:"auto", paddingBottom:4}}>
            {["All","Easy","Medium","Hard"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{padding:"6px 12px", borderRadius:999, fontSize:12, border:"1px solid rgba(255,255,255,0.1)", background: filter===f?"#ffcf4a":"rgba(255,255,255,0.05)", color: filter===f?"#000":"#d4d4d8", whiteSpace:"nowrap"}}>{f}</button>
            ))}
          </div>
          <div style={{marginTop:16, display:"flex", flexDirection:"column", gap:12}}>
            {filtered.map(q=>(
              <div key={q.day} style={{background:"rgba(255,255,255,0.035)", border:"1px solid", borderColor: q.completed?"rgba(16,185,129,0.2)": q.isToday?"rgba(255,176,32,0.3)":"rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
                <div style={{display:"flex", gap:8, alignItems:"center"}}>
                  <span style={{fontSize:12, color:"#71717a"}}>#{q.day}</span>
                  <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: q.difficulty==="Easy"?"rgba(16,185,129,0.1)": q.difficulty==="Medium"?"rgba(245,158,11,0.1)":"rgba(239,68,68,0.1)", color: q.difficulty==="Easy"?"#6ee7b7": q.difficulty==="Medium"?"#fcd34d":"#fca5a5"}}>{q.difficulty}</span>
                  <span style={{fontSize:11, color:"#71717a"}}>{q.topic||q.difficulty}</span>
                  {q.completed && !isGuest && <span style={{marginLeft:"auto", fontSize:11, background:"#10b981", color:"#000", padding:"4px 8px", borderRadius:999}}>✓ Done</span>}
                  {q.isToday && !q.completed && <span style={{marginLeft:"auto", fontSize:11, background:"#ffcf4a", color:"#000", padding:"4px 8px", borderRadius:999}}>Today</span>}
                </div>
                <h3 style={{fontWeight:600, marginTop:8}}>{q.title}</h3>
                <p style={{fontSize:12, color:"#71717a", marginTop:4}}>{(q.description||q.brief||"").slice(0,100)}...</p>
                <div style={{display:"flex", gap:8, marginTop:12}}>
                  <button onClick={()=>handleSolve(q.day)} style={{flex:1, padding:10, borderRadius:12, background: q.completed && !isGuest?"#10b981": isGuest?"rgba(255,255,255,0.08)": isDSA?"linear-gradient(90deg,#ffcf4a,#ff7a18)":"#fff", color: q.completed && !isGuest?"#000": isGuest?"#a1a1aa": isDSA?"#000":"#000", border:"none", fontWeight:600}}>{isGuest?"View": q.completed?"View":"Solve"}</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
