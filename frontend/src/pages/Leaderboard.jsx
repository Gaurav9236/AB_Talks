import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function Leaderboard(){
  const [people,setPeople]=useState(null);
  const [colleges,setColleges]=useState([]);
  const [track,setTrack]=useState("");
  const [college,setCollege]=useState("");
  const [sort,setSort]=useState("completed");

  async function fetchBoard(){
    const res=await api.community({track: track||undefined, college: college||undefined, sort});
    setPeople(res.people);
    if(res.colleges) setColleges(res.colleges);
  }
  useEffect(()=>{ fetchBoard(); },[track, college, sort]);

  if(!people) return <div style={{padding:20, color:"#a1a1aa"}}>Loading leaderboard…</div>;

  return (
    <div>
      <h1 style={{fontSize:24, fontWeight:800}}>Leaderboard 🏆</h1>
      <p style={{color:"#a1a1aa", fontSize:14, marginTop:4}}>Track-wise, college-wise, or overall.</p>

      <div style={{marginTop:16, display:"flex", gap:8, overflowX:"auto", paddingBottom:4}}>
        <button onClick={()=>setTrack("")} style={{padding:"6px 12px", borderRadius:999, fontSize:12, border:"1px solid rgba(255,255,255,0.1)", background: !track?"#ffcf4a":"rgba(255,255,255,0.05)", color: !track?"#000":"#d4d4d8", whiteSpace:"nowrap"}}>All Tracks</button>
        {[
          {id:"webdev", label:"Web Dev", emoji:"🌐"},
          {id:"ai", label:"AI", emoji:"🤖"},
          {id:"dsa", label:"DSA", emoji:"🧩"},
          {id:"mobile", label:"Mobile", emoji:"📱"},
        ].map(t=>(
          <button key={t.id} onClick={()=>setTrack(t.id)} style={{padding:"6px 12px", borderRadius:999, fontSize:12, border:"1px solid rgba(255,255,255,0.1)", background: track===t.id?"#ffcf4a":"rgba(255,255,255,0.05)", color: track===t.id?"#000":"#d4d4d8", whiteSpace:"nowrap"}}>{t.emoji} {t.label}</button>
        ))}
      </div>

      <div style={{display:"flex", gap:8, marginTop:12}}>
        <select value={college} onChange={e=>setCollege(e.target.value)} style={{flex:1, padding:10, borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}}>
          <option value="" style={{background:"#18181b"}}>All Colleges</option>
          {colleges.map(c=> <option key={c} value={c} style={{background:"#18181b"}}>{c}</option>)}
        </select>
        <select value={sort} onChange={e=>setSort(e.target.value)} style={{padding:10, borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff"}}>
          <option value="completed" style={{background:"#18181b"}}>Most Done</option>
          <option value="streak" style={{background:"#18181b"}}>Longest Streak</option>
          <option value="rating" style={{background:"#18181b"}}>Top Rated</option>
        </select>
      </div>

      <div style={{marginTop:16, display:"flex", flexDirection:"column", gap:8}}>
        {people.map(p=>(
          <Link key={p.id} to={`/u/${p.handle}`} style={{display:"flex", gap:12, alignItems:"center", padding:12, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16}}>
            <span style={{width:28, textAlign:"center", fontSize:12, color:"#71717a"}}>#{p.rank}</span>
            <div style={{width:40,height:40, borderRadius:"50%", background:`linear-gradient(135deg, ${p.track.color}, #ff7a18)`, display:"grid", placeItems:"center", color:"#000", fontWeight:800}}>{p.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}</div>
            <div style={{flex:1, minWidth:0}}>
              <div style={{fontWeight:600, display:"flex", gap:6, alignItems:"center", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>{p.name} <span>{p.track.emoji}</span></div>
              <div style={{fontSize:12, color:"#71717a"}}>{p.college||`@${p.handle}`} · ⭐ {p.ratingAvg?.toFixed(1)||"0.0"}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:14, fontWeight:600}}>{p.completed}/60</div>
              <div style={{fontSize:12, color:"#71717a"}}>🔥 {p.currentStreak}</div>
            </div>
          </Link>
        ))}
        {people.length===0 && <div style={{padding:24, textAlign:"center", color:"#71717a", background:"rgba(255,255,255,0.035)", borderRadius:16}}>No builders match these filters.</div>}
      </div>
    </div>
  );
}
