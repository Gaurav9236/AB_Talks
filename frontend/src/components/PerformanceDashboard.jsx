import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function PerformanceDashboard({currentDay}){
  const [data,setData]=useState(null);
  const [mode,setMode]=useState("cumulative");
  useEffect(()=>{ api.performance().then(d=>setData(d.performance)).catch(()=>setData([])); },[]);
  if(!data) return <div style={{padding:20, color:"#a1a1aa", background:"rgba(255,255,255,0.035)", borderRadius:16}}>Loading performance…</div>;
  if(data.length===0) return null;
  const totalDone=data[data.length-1].cumulative;
  const pct=Math.round(totalDone/60*100);
  const weekly=Array.from({length:9},(_,w)=>{
    const start=w*7+1, end=Math.min(60,start+6);
    const slice=data.slice(start-1,end);
    return {week:w+1, label:`W${w+1}`, done: slice.filter(p=>p.completed).length, total:slice.length};
  });
  const streakDays=(()=>{let max=0,cur=0; for(let i=0;i<currentDay;i++){ if(data[i]?.completed){cur++; max=Math.max(max,cur);} else cur=0; } return max;})();
  const thisWeek=weekly.find(w=> currentDay>=(w.week-1)*7+1 && currentDay<=w.week*7) || weekly[0];
  const avgPerWeek=(totalDone/Math.max(1,Math.ceil(currentDay/7))).toFixed(1);
  const heatColor=(lvl)=> lvl===3?"#ffcf4a": lvl===1?"rgba(239,68,68,0.3)":"rgba(255,255,255,0.05)";

  return (
    <div style={{display:"flex", flexDirection:"column", gap:16}}>
      <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
        <h3 style={{fontWeight:700, display:"flex", gap:8, alignItems:"center"}}>📊 Performance <span style={{fontSize:12, fontWeight:400, color:"#71717a"}}>App Analytics</span></h3>
        <div style={{display:"flex", background:"rgba(0,0,0,0.3)", padding:4, borderRadius:999, border:"1px solid rgba(255,255,255,0.05)"}}>
          {["cumulative","weekly"].map(m=>(
            <button key={m} onClick={()=>setMode(m)} style={{padding:"6px 12px", borderRadius:999, fontSize:12, textTransform:"capitalize", background: mode===m?"#ffcf4a":"transparent", color: mode===m?"#000":"#a1a1aa", border:"none"}}>{m}</button>
          ))}
        </div>
      </div>

      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8}}>
        <div style={{background:"linear-gradient(135deg, rgba(255,176,32,0.1), rgba(255,122,24,0.05))", border:"1px solid rgba(255,176,32,0.1)", borderRadius:16, padding:12, textAlign:"center"}}>
          <div style={{fontSize:10, color:"#71717a", letterSpacing:1, textTransform:"uppercase"}}>Completed</div>
          <div style={{fontWeight:800, fontSize:20, marginTop:4}}>{totalDone}<span style={{fontSize:14, color:"#71717a"}}>/60</span></div>
          <div style={{fontSize:11, color:"#10b981", marginTop:4}}>{pct}%</div>
        </div>
        <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:12, textAlign:"center"}}>
          <div style={{fontSize:10, color:"#71717a", letterSpacing:1, textTransform:"uppercase"}}>Best Streak</div>
          <div style={{fontWeight:800, fontSize:20, marginTop:4}}>🔥 {streakDays}</div>
          <div style={{fontSize:11, color:"#71717a", marginTop:4}}>days</div>
        </div>
        <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:12, textAlign:"center"}}>
          <div style={{fontSize:10, color:"#71717a", letterSpacing:1, textTransform:"uppercase"}}>Avg / Week</div>
          <div style={{fontWeight:800, fontSize:20, marginTop:4}}>{avgPerWeek}</div>
          <div style={{fontSize:11, color:"#71717a", marginTop:4}}>tasks</div>
        </div>
      </div>

      <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16, position:"relative", overflow:"hidden"}}>
        <div style={{position:"absolute", inset:0, background:"linear-gradient(135deg, rgba(255,176,32,0.04), transparent)", pointerEvents:"none"}}/>
        <div style={{position:"relative"}}>
          <div style={{display:"flex", justifyContent:"space-between", marginBottom:12}}>
            <span style={{fontSize:14, fontWeight:600}}>{mode==="cumulative"?"Cumulative Progress":"Weekly Output"}</span>
            <span style={{fontSize:12, color:"#a1a1aa"}}>{mode==="cumulative"?`Day ${currentDay} • ${totalDone} done`:`Week ${thisWeek.week} • ${thisWeek.done}/${thisWeek.total}`}</span>
          </div>
          {mode==="cumulative" ? (
            <div style={{overflowX:"auto"}}>
              <svg width={340} height={110} style={{width:"100%"}}>
                {[0,15,30,45,60].map(d=>{
                  const x=14+d*(312/60);
                  return <line key={d} x1={x} y1={14} x2={x} y2={96} stroke="rgba(255,255,255,0.06)"/>
                })}
                {(()=>{
                  const W=340,H=110,pad=14;
                  const max=Math.max(1, Math.max(...data.map(p=>p.cumulative)));
                  const stepX=(W-pad*2)/60, stepY=(H-pad*2)/max;
                  const path=data.map((p,i)=>`${i===0?"M":"L"} ${pad+p.day*stepX} ${H-pad-p.cumulative*stepY}`).join(" ");
                  const area=`${path} L ${pad+60*stepX} ${H-pad} L ${pad+1*stepX} ${H-pad} Z`;
                  return <>
                    <path d={area} fill="rgba(255,176,32,0.14)"/>
                    <path d={path} fill="none" stroke="#ffb020" strokeWidth={2.5} strokeLinejoin="round"/>
                    {data.filter((_,i)=>(i+1)%10===0||i===0).map(p=>(
                      <circle key={p.day} cx={pad+p.day*14/60*312/60?pad+p.day*stepX:0} cy={H-pad-p.cumulative*stepY} r={p.completed?3:2} fill={p.completed?"#ffb020":"#52525b"} stroke="#0b0b0f" strokeWidth={1}/>
                    ))}
                  </>
                })()}
              </svg>
              <div style={{display:"flex", justifyContent:"space-between", fontSize:10, color:"#52525b", marginTop:4}}><span>Day 1</span><span>Day 15</span><span>Day 30</span><span>Day 60</span></div>
            </div>
          ) : (
            <div style={{display:"flex", gap:6, height:110, alignItems:"flex-end", padding:"0 4px"}}>
              {weekly.map(w=>(
                <div key={w.week} style={{flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4}}>
                  <div style={{width:"100%", display:"flex", flexDirection:"column", justifyContent:"flex-end", height:90, gap:2}}>
                    <div style={{width:"100%", borderRadius:"6px 6px 0 0", background:"linear-gradient(to top, #f59e0b, #facc15)", height:`${(w.done/Math.max(...weekly.map(x=>x.total)))*80}px`, opacity:w.done===0?0.3:1}}/>
                    <div style={{width:"100%", borderRadius:"6px 6px 0 0", background:"rgba(255,255,255,0.1)", height:`${((w.total-w.done)/Math.max(...weekly.map(x=>x.total)))*20}px`}}/>
                  </div>
                  <span style={{fontSize:10, color:"#71717a"}}>W{w.week}</span>
                  <span style={{fontSize:10, fontWeight:600}}>{w.done}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
        <div style={{display:"flex", justifyContent:"space-between", marginBottom:12}}><span style={{fontSize:14, fontWeight:600}}>60-Day Heatmap</span><span style={{fontSize:12, color:"#71717a"}}>like GitHub</span></div>
        <div style={{display:"grid", gridTemplateColumns:"repeat(10,1fr)", gap:6}}>
          {data.map(p=>{
            const lvl=p.completed?3: p.day<currentDay?1:0;
            const isToday=p.day===currentDay;
            return <div key={p.day} style={{aspectRatio:"1", borderRadius:6, display:"grid", placeItems:"center", fontSize:10, fontWeight:600, background: heatColor(lvl), color: lvl===3?"#000":"#52525b", border: isToday?"2px solid #fff":"none"}}>{lvl===1?"×":p.day}</div>
          })}
        </div>
      </div>

      <div style={{background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
        <div style={{fontSize:14, fontWeight:600, marginBottom:12}}>Weekly Breakdown</div>
        <div style={{display:"flex", flexDirection:"column", gap:8}}>
          {weekly.slice(0,6).map(w=>(
            <div key={w.week} style={{display:"flex", gap:12, alignItems:"center"}}>
              <span style={{width:32, fontSize:12, color:"#71717a"}}>{w.label}</span>
              <div style={{flex:1, height:8, background:"rgba(255,255,255,0.05)", borderRadius:999, overflow:"hidden"}}>
                <div style={{height:"100%", width:`${(w.done/w.total)*100}%`, background:"linear-gradient(90deg,#ffcf4a,#ff7a18)"}}/>
              </div>
              <span style={{width:40, fontSize:12, textAlign:"right"}}>{w.done}/{w.total}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
