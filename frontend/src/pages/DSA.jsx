import { useEffect, useState } from "react";
import { api } from "../services/api";
import CodeEditor from "../components/CodeEditor";

export default function DSA(){
  const [qs,setQs]=useState(null);
  const [filter,setFilter]=useState("All");
  const [solveDay,setSolveDay]=useState(null);
  useEffect(()=>{ api.dsaList().then(d=>setQs(d.questions)).catch(()=>setQs([])); },[]);
  if(!qs) return <div style={{padding:20, color:"#a1a1aa"}}>Loading DSA…</div>;
  const filtered=filter==="All"?qs:qs.filter(q=>q.difficulty===filter);
  const todayQ=qs.find(q=>q.isToday)||qs.find(q=>!q.completed);
  const done=qs.filter(q=>q.completed).length;

  return (
    <div>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <h1 style={{fontSize:24, fontWeight:800}}>DSA 60 🧩</h1>
        <span style={{fontSize:12, padding:"6px 12px", borderRadius:999, background:"rgba(132,204,22,0.1)", border:"1px solid rgba(132,204,22,0.2)", color:"#a3e635"}}>{done}/60</span>
      </div>
      <p style={{color:"#a1a1aa", fontSize:14, marginTop:4}}>Solve daily — code, run, submit. No more just reading.</p>
      <div style={{height:8, background:"rgba(255,255,255,0.05)", borderRadius:999, marginTop:12, overflow:"hidden"}}>
        <div style={{height:"100%", width:`${Math.round(done/60*100)}%`, background:"linear-gradient(90deg,#84cc16,#10b981)"}}/>
      </div>

      {todayQ && solveDay!==todayQ.day && (
        <div style={{marginTop:20, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,176,32,0.2)", borderRadius:20, padding:16}}>
          <div style={{display:"flex", gap:8, alignItems:"center"}}>
            <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background:"#ffcf4a", color:"#000", fontWeight:700}}>Today</span>
            <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: todayQ.difficulty==="Easy"?"rgba(16,185,129,0.1)": todayQ.difficulty==="Medium"?"rgba(245,158,11,0.1)":"rgba(239,68,68,0.1)", color: todayQ.difficulty==="Easy"?"#6ee7b7": todayQ.difficulty==="Medium"?"#fcd34d":"#fca5a5"}}>{todayQ.difficulty}</span>
            <span style={{fontSize:12, color:"#71717a"}}>{todayQ.topic}</span>
          </div>
          <h3 style={{fontWeight:600, marginTop:8}}>{todayQ.title}</h3>
          <p style={{fontSize:14, color:"#a1a1aa", marginTop:4}}>{todayQ.description.slice(0,120)}...</p>
          <button onClick={()=>setSolveDay(todayQ.day)} style={{width:"100%", marginTop:12, padding:12, borderRadius:12, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)", color:"#000", fontWeight:600, border:"none"}}>▶ Solve Now — Code Editor</button>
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
                  <div style={{fontSize:12, color:"#71717a"}}>DSA · Day {q.day} · {q.difficulty} · {q.topic}</div>
                  <h2 style={{fontSize:20, fontWeight:700, marginTop:4}}>{q.title}</h2>
                  <p style={{fontSize:14, color:"#d4d4d8", marginTop:8}}>{q.description}</p>
                  <div style={{marginTop:12, background:"rgba(255,255,255,0.03)", padding:12, borderRadius:12, fontSize:12, color:"#a1a1aa"}}>
                    <div><b style={{color:"#e4e4e7"}}>Example:</b> {q.example}</div>
                    <div style={{marginTop:4}}><b style={{color:"#e4e4e7"}}>Constraints:</b> {q.constraints}</div>
                  </div>
                  <details style={{marginTop:12, background:"rgba(255,176,32,0.1)", border:"1px solid rgba(255,176,32,0.15)", padding:12, borderRadius:12}}>
                    <summary style={{color:"#ffcf4a", fontSize:14, cursor:"pointer"}}>💡 Hint</summary>
                    <p style={{fontSize:14, color:"#d4d4d8", marginTop:4}}>{q.hint}</p>
                  </details>
                  <a href={q.link} target="_blank" rel="noreferrer" style={{fontSize:12, color:"#71717a", textDecoration:"underline", marginTop:12, display:"inline-block"}}>View on LeetCode ↗</a>
                </div>
                <CodeEditor day={q.day} initialCode={q.savedCode||""} initialLanguage={q.savedLanguage} starterCodes={q.starterCode} testCases={q.testCases} completed={q.completed} onSubmitted={()=> setQs(qs.map(x=>x.day===q.day?{...x, completed:true}:x))} />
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
                  <span style={{fontSize:11, color:"#71717a"}}>{q.topic}</span>
                  {q.completed && <span style={{marginLeft:"auto", fontSize:11, background:"#10b981", color:"#000", padding:"4px 8px", borderRadius:999}}>✓ Solved</span>}
                  {q.isToday && !q.completed && <span style={{marginLeft:"auto", fontSize:11, background:"#ffcf4a", color:"#000", padding:"4px 8px", borderRadius:999}}>Today</span>}
                </div>
                <h3 style={{fontWeight:600, marginTop:8}}>{q.title}</h3>
                <p style={{fontSize:12, color:"#71717a", marginTop:4}}>{q.description.slice(0,100)}...</p>
                <div style={{display:"flex", gap:8, marginTop:12}}>
                  <button onClick={()=>setSolveDay(q.day)} style={{flex:1, padding:10, borderRadius:12, background:"#fff", color:"#000", border:"none", fontWeight:600}}>{q.completed?"View Solution":"Solve"}</button>
                  <a href={q.link} target="_blank" rel="noreferrer" style={{padding:"10px 12px", borderRadius:12, border:"1px solid rgba(255,255,255,0.1)", fontSize:12, display:"grid", placeItems:"center"}}>LeetCode ↗</a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
