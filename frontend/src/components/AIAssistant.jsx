import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../services/api";

export default function AIAssistant(){
  const {pathname}=useLocation();
  const [open,setOpen]=useState(false);
  const [input,setInput]=useState("");
  const [context,setContext]=useState("");
  const [msgs,setMsgs]=useState([{role:"assistant", content:"Hey! I'm your ABTalks AI tutor 🤖\nI know what page you're on — say \"answer this question\" to get a direct solution!"}]);
  const [loading,setLoading]=useState(false);
  const scroller=useRef(null);

  // Movable FAB position
  const [fabPos, setFabPos] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0, fabX: 0, fabY: 0 });
  const fabRef = useRef(null);

  function onPointerDown(e){
    dragging.current = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    start.current = { x: clientX, y: clientY, fabX: fabPos.x, fabY: fabPos.y };
    e.preventDefault();
  }

  useEffect(()=>{
    function onMove(e){
      if(!dragging.current) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const dx = clientX - start.current.x;
      const dy = clientY - start.current.y;
      // limit within viewport
      let nx = start.current.fabX + dx;
      let ny = start.current.fabY + dy;
      // keep within bounds roughly
      nx = Math.max(-window.innerWidth + 80, Math.min(0, nx));
      ny = Math.max(-window.innerHeight + 80, Math.min(80, ny));
      setFabPos({ x: nx, y: ny });
    }
    function onUp(e){
      if(dragging.current){
        dragging.current = false;
        // if small move, treat as click
        const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
        const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
        const dx = Math.abs(clientX - start.current.x);
        const dy = Math.abs(clientY - start.current.y);
        if(dx < 8 && dy < 8){
          setOpen(o=>!o);
        }
      }
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return ()=>{
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  },[fabPos]);

  useEffect(()=>{ scroller.current?.scrollTo({top:scroller.current.scrollHeight, behavior:"smooth"}); },[msgs]);

  useEffect(()=>{
    if(!open) return;
    (async()=>{
      let ctx=`Page: ${pathname}`;
      try{
        if(pathname.startsWith("/day/")){
          const day=pathname.split("/")[2];
          const res=await api.getDay(Number(day)).catch(()=>null);
          if(res?.day) ctx+=`\nTask Day ${day}: ${res.day.title} — ${res.day.brief} | Goal: ${res.day.goal} | Difficulty: ${res.day.difficulty}`;
          try{
            const dres=await api.challengeGet(Number(day)).catch(()=>null);
            if(dres?.title) ctx+=`\nChallenge Q Day ${day}: ${dres.title} (${dres.difficulty}) — ${dres.description||dres.brief}`;
            else {
              const dsares=await api.dsaGet(Number(day)).catch(()=>null);
              if(dsares?.title) ctx+=`\nDSA Day ${day}: ${dsares.title}`;
            }
          }catch{}
        } else if(pathname==="/challenge"||pathname==="/dsa"){
          ctx+=`\nSection: Challenge 60 — domain-wise 60 unique tasks`;
          try{
            const c=await api.challengeList().catch(()=>null);
            if(c?.questions) {
              const today=c.questions.find(q=>q.isToday);
              if(today) ctx+=`\nToday's Challenge: Day ${today.day} ${today.title} (${today.difficulty}) — ${today.description||today.brief}`;
            }
          }catch{}
        } else if(pathname==="/dashboard"){
          try{
            const {user}=await api.me();
            if(user) ctx+=`\nDashboard: ${user.name}, Active Track: ${user.track?.name || user.activeTrackId}, Day ${user.currentDay}, ${user.completed}/60, tracks: ${(user.trackIds||[]).join(", ")}`;
          }catch{}
        } else if(pathname==="/resume"){
          ctx+=`\nSection: Resume ATS & Builder`;
        } else if(pathname.startsWith("/profile")){
          ctx+=`\nSection: Profile with analytics, heatmap, achievements`;
        } else if(pathname.startsWith("/planner")){
          ctx+=`\nSection: Custom 60-day Planner builder`;
        }
      }catch{}
      setContext(ctx);
      if(pathname.startsWith("/day/") || pathname.startsWith("/challenge")){
        setMsgs(m=> m.length===1 ? [{role:"assistant", content: `I see you're on ${pathname} 📍\n${ctx.split("\n")[1]||""}\nJust type "answer this question" and I'll solve it step-by-step with code! ✨`}]:m);
      }
    })();
  },[open, pathname]);

  async function send(toSend){
    const text = (toSend ?? input).trim();
    if(!text||loading) return;
    if(!toSend) setInput("");
    else setInput("");
    let effective=text;
    const isAnswer=/answer this question|solve this|solution|answer it|do this/i.test(text);
    if(isAnswer && context) {
      effective=`Context: ${context}\n\nUser request: "${text}"\n\nPlease solve the current question/task on this page directly. If it's a DSA coding problem, provide approach, time complexity, and complete JavaScript solution code. If it's a build task (webdev/AI/mobile), provide step-by-step build guide with code snippets. Be concise, friendly, and helpful.`;
    } else if(context) {
      effective=`Context: ${context}\n\nUser: ${text}`;
    }
    setMsgs(m=>[...m,{role:"user", content:text}]);
    setLoading(true);
    try{
      const data=await api.aiChat({message: effective, history: msgs.slice(-6).map(m=>({role:m.role, content:m.content}))});
      setMsgs(m=>[...m,{role:"assistant", content: data.reply||"No reply."}]);
    }catch(e){
      const msg = e.response?.data?.error || e.message || "Network error";
      if(msg.includes("not reachable") || msg.includes("Failed to fetch")){
        setMsgs(m=>[...m,{role:"assistant", content:"⚠️ Backend not reachable. Make sure `cd mern/backend && npm run dev` is running and MONGO_URI is set. For AI, add GROQ_API_KEY to backend/.env. Meanwhile, try: Break the problem into steps, write pseudocode, then code!"}]);
      } else {
        setMsgs(m=>[...m,{role:"assistant", content: "🤖 Mock AI (add GROQ_API_KEY for real Llama 3.1)\n\n"+text+"\n\nTip: For DSA, try hash map for Two Sum; for build tasks, start with HTML structure then add CSS mobile-first!"}]);
      }
    } finally{ setLoading(false); }
  }

  function handleQuick(q){
    setInput(q);
    setTimeout(()=> send(q), 50);
  }

  // draggable FAB style
  const fabStyle = {
    position: "fixed",
    right: 16,
    bottom: pathname.startsWith("/day/") || pathname.startsWith("/profile") ? 88 : 24, // avoid profile tabs
    zIndex: 50,
    width: 56, height: 56,
    borderRadius: "50%",
    background: "linear-gradient(135deg,#ffcf4a,#ff7a18)",
    color: "#000",
    display: "grid",
    placeItems: "center",
    fontSize: 22,
    border: "none",
    boxShadow: "0 8px 24px rgba(255,122,24,0.4)",
    cursor: dragging.current ? "grabbing" : "grab",
    touchAction: "none",
    transform: `translate(${fabPos.x}px, ${fabPos.y}px)`,
    transition: dragging.current ? "none" : "transform 0.2s",
    userSelect: "none",
  };

  return (
    <>
      {!open && (
        <button
          ref={fabRef}
          onMouseDown={onPointerDown}
          onTouchStart={onPointerDown}
          style={fabStyle}
          title="Drag to move • Tap to open"
          aria-label="Open AI Assistant - drag to move"
        >
          🤖
        </button>
      )}
      {open && (
        <div style={{position:"fixed", inset:0, zIndex:40, background:"rgba(0,0,0,0.45)", display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:16}}>
          <div style={{background:"#0f0f12", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, overflow:"hidden", display:"flex", flexDirection:"column", maxHeight:"72vh", maxWidth:380, marginLeft:"auto", width:"100%", boxShadow:"0 16px 48px rgba(0,0,0,0.5)", transform: `translate(${fabPos.x}px, ${fabPos.y}px)`, transition:"transform 0.2s"}}>
            <div style={{padding:"12px 16px", borderBottom:"1px solid rgba(255,255,255,0.08)", display:"flex", justifyContent:"space-between", background:"linear-gradient(90deg, rgba(255,207,74,0.12), rgba(255,122,24,0.08))"}}>
              <div>
                <div style={{fontWeight:700, fontSize:14, display:"flex", gap:6, alignItems:"center"}}>🤖 ABTalks AI <span style={{fontSize:10, background:"rgba(16,185,129,0.15)", color:"#6ee7b7", padding:"2px 6px", borderRadius:999}}>Groq · Llama 3.1</span></div>
                <div style={{fontSize:11, color:"#a1a1aa", marginTop:2}}>Knows your page · {pathname}</div>
              </div>
              <button onClick={()=>setOpen(false)} style={{background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.1)", color:"#e4e4e7", width:32, height:32, borderRadius:"50%", display:"grid", placeItems:"center", fontSize:14, flexShrink:0}}>✕</button>
            </div>
            <div ref={scroller} style={{
              flex:1, overflow:"auto", padding:12, display:"flex", flexDirection:"column", gap:12,
              backgroundColor:"#0f0f12",
              backgroundImage:`radial-gradient(circle at 1px 1px, rgba(255,207,74,0.10) 1px, transparent 0)`,
              backgroundSize:"22px 22px",
              position:"relative"
            }}>
              <div style={{position:"absolute", inset:0, display:"grid", placeItems:"center", opacity:0.05, fontSize:100, pointerEvents:"none", transform:"rotate(-12deg)"}}>❓ Ask</div>
              <div style={{position:"absolute", top:30, right:24, opacity:0.06, fontSize:64, pointerEvents:"none"}}>💬</div>
              <div style={{position:"absolute", bottom:50, left:24, opacity:0.04, fontSize:56, pointerEvents:"none"}}>🤖</div>
              <div style={{position:"absolute", bottom:120, right:40, opacity:0.03, fontSize:48, pointerEvents:"none"}}>✨</div>
              {msgs.map((m,i)=>(
                <div key={i} style={{maxWidth:"84%", padding:"10px 12px", borderRadius:16, fontSize:14, whiteSpace:"pre-wrap", alignSelf: m.role==="user"?"flex-end":"flex-start", background: m.role==="user"?"#ffcf4a":"rgba(255,255,255,0.07)", color: m.role==="user"?"#000":"#e4e4e7", border: m.role==="user"?"none":"1px solid rgba(255,255,255,0.08)", position:"relative", zIndex:1}}>
                  {m.content}
                </div>
              ))}
              {loading && <div style={{fontSize:12, color:"#a1a1aa", position:"relative", zIndex:1, background:"rgba(255,255,255,0.05)", padding:"8px 12px", borderRadius:12, alignSelf:"flex-start"}}>Thinking… aware of {pathname}… ✨</div>}
              <div style={{display:"flex", gap:6, flexWrap:"wrap", marginTop:4, position:"relative", zIndex:1}}>
                {["answer this question","explain hint","give approach"].map(q=>(
                  <button key={q} onClick={()=> handleQuick(q)} style={{fontSize:11, padding:"7px 12px", borderRadius:999, background:"rgba(255,207,74,0.14)", border:"1px solid rgba(255,207,74,0.25)", color:"#ffcf4a", fontWeight:500}}>{q}</button>
                ))}
              </div>
            </div>
            <div style={{padding:"10px 10px", borderTop:"1px solid rgba(255,255,255,0.08)", display:"flex", gap:8, background:"#0f0f12", alignItems:"center"}}>
              <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&& send()} placeholder={pathname.startsWith("/day/")||pathname.startsWith("/challenge")?"Ask 'answer this question'…":"Ask about your task…"} style={{flex:1, minWidth:0, padding:"11px 14px", borderRadius:14, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", color:"#fff", outline:"none", fontSize:14}}/>
              <button onClick={()=>send()} disabled={loading||!input.trim()} style={{flexShrink:0, width:44, height:44, borderRadius:14, background: input.trim() ? "#ffcf4a" : "rgba(255,255,255,0.08)", color: input.trim()?"#000":"#71717a", fontWeight:700, border:"none", display:"grid", placeItems:"center", fontSize:16}}>↑</button>
              <button onClick={()=>setOpen(false)} style={{flexShrink:0, width:44, height:44, borderRadius:14, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"#a1a1aa", display:"grid", placeItems:"center", fontSize:16}}>✕</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
