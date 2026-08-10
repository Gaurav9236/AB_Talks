import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import Loader from "../components/Loader";

const TRACKS = [
  { id:"webdev", name:"Web Development", emoji:"🌐" },
  { id:"dsa", name:"DSA", emoji:"🧩" },
  { id:"ai", name:"AI & ML", emoji:"🤖" },
  { id:"mobile", name:"Mobile", emoji:"📱" },
];

export default function Planner(){
  const [planners, setPlanners] = useState(null);
  const [selected, setSelected] = useState(null);
  const [activeDay, setActiveDay] = useState(1);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [track, setTrack] = useState("webdev");
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load(){
    try{
      const { planners } = await api.plannerList();
      setPlanners(planners);
    } catch(e){ setPlanners([]); }
    finally{ setLoading(false); }
  }

  useEffect(()=>{ load(); },[]);

  useEffect(()=>{
    if(selected) setActiveDay(1);
  }, [selected?._id]);

  async function create(){
    if(!title.trim() || title.length<3) return alert("Title at least 3 chars");
    setCreating(true);
    try{
      const { planner } = await api.plannerCreate({ title, description: desc, trackId: track });
      setPlanners([planner, ...(planners||[])]);
      setTitle(""); setDesc("");
      setSelected(planner);
      setActiveDay(1);
    } catch(e){ alert(e.response?.data?.error || "Failed"); }
    finally{ setCreating(false); }
  }

  async function toggle(p, day){
    try{
      const { planner } = await api.plannerToggle(p._id, day);
      setPlanners(planners.map(x=> String(x._id)===String(planner._id) ? planner : x));
      if(selected && String(selected._id)===String(planner._id)) setSelected(planner);
    }catch{}
  }

  async function remove(p){
    if(!confirm(`Delete planner "${p.title}"?`)) return;
    await api.plannerDelete(p._id).catch(()=>{});
    setPlanners(planners.filter(x=>String(x._id)!==String(p._id)));
    if(selected && String(selected._id)===String(p._id)) setSelected(null);
  }

  if(loading) return <Loader/>;

  if(selected){
    const done = selected.days.filter(d=>d.completed).length;
    const pct = Math.round(done/60*100);
    const d = selected.days.find(x=>x.day===activeDay) || selected.days[0];
    return (
      <div>
        <div style={{display:"flex", gap:8, alignItems:"center"}}>
          <button onClick={()=>setSelected(null)} style={{color:"#a1a1aa", background:"none", border:"none"}}>← Back</button>
          <span style={{fontSize:12, color:"#a1a1aa"}}>{selected.trackId}</span>
        </div>
        <h1 style={{fontSize:22, fontWeight:800, marginTop:8}}>{selected.title}</h1>
        <p style={{fontSize:13, color:"#a1a1aa", marginTop:4}}>{selected.description || "Your custom 60-day study plan"}</p>
        <div style={{marginTop:12, display:"flex", gap:8, alignItems:"center"}}>
          <div style={{flex:1, height:8, background:"rgba(255,255,255,0.05)", borderRadius:999, overflow:"hidden"}}>
            <div style={{height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)"}}/>
          </div>
          <span style={{fontSize:12, color:"#a1a1aa"}}>{done}/60 • {pct}%</span>
        </div>

        {/* One day at a time — compact */}
        <div style={{marginTop:16, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:16}}>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
            <span style={{fontSize:12, color:"#a1a1aa"}}>Day {d.day} of 60</span>
            <span style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: d.completed?"rgba(16,185,129,0.15)":"rgba(255,255,255,0.06)", color: d.completed?"#10b981":"#a1a1aa", border: d.completed?"1px solid rgba(16,185,129,0.2)":"1px solid rgba(255,255,255,0.1)"}}>{d.completed?"✓ Done":"Todo"}</span>
          </div>
          <h3 style={{fontWeight:700, marginTop:8, fontSize:15}}>Day {d.day}: {d.title}</h3>
          <p style={{fontSize:13, color:"#a1a1aa", marginTop:6, lineHeight:1.5}}>{d.brief}</p>
          {d.goal && (
            <div style={{marginTop:10, padding:10, borderRadius:12, background:"rgba(255,207,74,0.08)", border:"1px solid rgba(255,207,74,0.15)"}}>
              <div style={{fontSize:12, fontWeight:600, color:"#ffcf4a"}}>🎯 Goal</div>
              <div style={{fontSize:12, color:"#e4e4e7", marginTop:4}}>{d.goal}</div>
            </div>
          )}
          <button onClick={()=>toggle(selected, d.day)} style={{width:"100%", marginTop:12, padding:10, borderRadius:12, background: d.completed?"#10b981":"linear-gradient(90deg,#ffcf4a,#ff7a18)", color: d.completed?"#000":"#000", fontWeight:700, border:"none"}}>{d.completed?"✓ Completed — Tap to undo":"✓ Mark as Done"}</button>
          <div style={{display:"flex", justifyContent:"space-between", marginTop:12, gap:8}}>
            <button disabled={activeDay<=1} onClick={()=>setActiveDay(v=>Math.max(1, v-1))} style={{flex:1, padding:8, borderRadius:10, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", opacity: activeDay<=1?0.4:1}}>‹ Prev</button>
            <span style={{padding:"8px 12px", borderRadius:10, background:"rgba(0,0,0,0.3)", color:"#a1a1aa", fontSize:12}}>{activeDay} / 60</span>
            <button disabled={activeDay>=60} onClick={()=>setActiveDay(v=>Math.min(60, v+1))} style={{flex:1, padding:8, borderRadius:10, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", opacity: activeDay>=60?0.4:1}}>Next ›</button>
          </div>
        </div>

        {/* Mini nav — nearby days */}
        <div style={{display:"flex", gap:6, justifyContent:"center", marginTop:12, flexWrap:"wrap"}}>
          {selected.days.slice(Math.max(0, activeDay-3), Math.min(60, activeDay+4)).map(item=>(
            <button key={item.day} onClick={()=>setActiveDay(item.day)} style={{width:28,height:28, borderRadius:8, background: item.day===activeDay ? "#ffcf4a" : item.completed ? "#10b981" : "rgba(255,255,255,0.08)", color: item.day===activeDay ? "#000" : item.completed ? "#000" : "#a1a1aa", border:"none", fontSize:11, fontWeight: item.day===activeDay?700:400}}>
              {item.day}
            </button>
          ))}
        </div>
        <div style={{textAlign:"center", marginTop:8, fontSize:11, color:"#71717a"}}>Showing 1 day at a time — use Prev/Next to study</div>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{fontSize:24, fontWeight:800, display:"flex", gap:8, alignItems:"center"}}>📚 60-Day Planner <span style={{fontSize:11, background:"rgba(255,207,74,0.15)", color:"#ffcf4a", padding:"4px 8px", borderRadius:999}}>NEW</span></h1>
      <p style={{fontSize:13, color:"#a1a1aa", marginTop:6}}>Agar kuch alag padhna hai — blockchain, design, CP — apna khud ka 60-din planner banao aur roz ek din padho.</p>

      <div style={{marginTop:16, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:14}}>
        <h3 style={{fontWeight:600, fontSize:14}}>✨ Create new planner</h3>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g., Master React in 60 days" style={{width:"100%", marginTop:10, padding:"10px 12px", borderRadius:10, background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}}/>
        <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="What will you study? (optional)" rows={2} style={{width:"100%", marginTop:8, padding:"10px 12px", borderRadius:10, background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", resize:"none"}}/>
        <div style={{display:"flex", gap:6, marginTop:10, flexWrap:"wrap"}}>
          {TRACKS.map(t=>{
            const active=track===t.id;
            return <button key={t.id} onClick={()=>setTrack(t.id)} style={{padding:"6px 12px", borderRadius:999, fontSize:12, border: active?"1px solid #ffcf4a":"1px solid rgba(255,255,255,0.1)", background: active?"#ffcf4a":"rgba(255,255,255,0.05)", color: active?"#000":"#d4d4d8"}}>{t.emoji} {t.name.split(" ")[0]}</button>
          })}
        </div>
        <p style={{fontSize:11, color:"#71717a", marginTop:8}}>We auto-generate 60 days from your track — Day 1 kickoff → Day 60 showcase. Open karne ke baad ek din dikhega.</p>
        <button onClick={create} disabled={creating || title.length<3} style={{width:"100%", marginTop:12, padding:12, borderRadius:12, background: title.length>=3?"linear-gradient(90deg,#ffcf4a,#ff7a18)":"rgba(255,255,255,0.06)", color: title.length>=3?"#000":"#52525b", fontWeight:700, border:"none", opacity: creating?0.6:1}}>
          {creating?"Creating...":"Create 60-Day Planner →"}
        </button>
      </div>

      <h3 style={{fontWeight:700, marginTop:20, fontSize:14}}>Your planners ({planners?.length||0})</h3>
      {!planners || planners.length===0 ? (
        <div style={{marginTop:10, padding:20, background:"rgba(255,255,255,0.02)", border:"1px dashed rgba(255,255,255,0.1)", borderRadius:14, textAlign:"center", color:"#71717a", fontSize:13}}>
          No planner yet — create one above and start studying 📖
        </div>
      ) : (
        <div style={{marginTop:10, display:"grid", gap:10}}>
          {planners.map(p=>{
            const done=p.days.filter(d=>d.completed).length;
            const pct=Math.round(done/60*100);
            return (
              <div key={p._id} style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:14, padding:14}}>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                  <div style={{fontWeight:600}}>{p.title}</div>
                  <button onClick={()=>remove(p)} style={{fontSize:11, color:"#fca5a5", background:"none", border:"none"}}>Delete</button>
                </div>
                <div style={{fontSize:12, color:"#a1a1aa", marginTop:4}}>{p.description || "Custom plan"} • {TRACKS.find(t=>t.id===p.trackId)?.emoji} {p.trackId}</div>
                <div style={{height:6, background:"rgba(255,255,255,0.06)", borderRadius:999, marginTop:10, overflow:"hidden"}}>
                  <div style={{height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#ffcf4a,#10b981)"}}/>
                </div>
                <div style={{display:"flex", justifyContent:"space-between", marginTop:6, fontSize:11, color:"#a1a1aa"}}>
                  <span>{done}/60 • {pct}%</span>
                  <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                </div>
                <button onClick={()=>{ setSelected(p); setActiveDay(1); }} style={{width:"100%", marginTop:10, padding:10, borderRadius:10, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", fontWeight:600, fontSize:13}}>Open planner → Study (1 day at a time)</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
