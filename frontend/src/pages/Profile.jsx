import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader";
import StreakRing from "../components/StreakRing";
import PerformanceDashboard from "../components/PerformanceDashboard";
import ResumeATS from "../components/ResumeATS";

const initials = n=> n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

export default function Profile(){
  const {handle}=useParams();
  const {user: meAuth}=useAuth();
  const isMe=!handle || handle===meAuth?.handle;
  const target=handle || meAuth?.handle;
  const [data,setData]=useState(null);
  const [tab,setTab]=useState("overview");
  const [myStars,setMyStars]=useState(null);

  useEffect(()=>{
    if(!target) return;
    (async()=>{
      if(isMe){
        const {user}=await api.me().catch(()=>({user:null}));
        if(!user) return;
        const subs=await api.performance().catch(()=>({performance:[]}));
        // For own profile, we need full challenge + performance. Use publicProfile for self? Use me endpoint.
        // We'll fetch challenge via hack: get day 1 to know track, but we have user already.
        // For own profile, we can reuse community? Simpler: use api.publicProfile for own handle
        const pub=await api.publicProfile(user.handle).catch(()=>null);
        if(pub){
          setData({profile: pub.profile, challenge: pub.challenge, performance: pub.performance, tabData: user});
          setMyStars(null);
        } else {
          setData({profile:user, challenge:[], performance: subs.performance||[]});
        }
      } else {
        const pub=await api.publicProfile(handle);
        setData(pub);
        setMyStars(pub.myStars);
      }
    })();
  },[target, isMe]);

  if(!data) return <Loader/>;
  const {profile, challenge=[]}=data;
  // If we didn't get challenge, generate empty
  const displayChallenge=challenge.length?challenge: Array.from({length:60},(_,i)=>({day:i+1, status: i<profile.currentDay? (profile.completed>i?"completed":"missed") : i+1===profile.currentDay?"today":"locked", title:`Day ${i+1}`}));

  const handleRate=async(stars)=>{
    if(isMe) return;
    await api.rate(profile.handle, stars);
    setMyStars(stars);
    // update avg locally
    const newAvg= (profile.ratingAvg*profile.ratingCount + stars)/(profile.ratingCount+1);
  };

  return (
    <div>
      <div style={{display:"flex", justifyContent:"space-between"}}>
        <Link to={isMe?"/dashboard":"/leaderboard"} style={{color:"#a1a1aa", fontSize:14}}>← {isMe?"Dashboard":"Board"}</Link>
        {isMe && <Link to="/profile/edit" style={{fontSize:12, padding:"6px 12px", borderRadius:999, border:"1px solid rgba(255,176,32,0.3)", color:"#ffcf4a"}}>Edit profile</Link>}
      </div>

      <div style={{textAlign:"center", marginTop:20}}>
        <div style={{position:"relative", width:88, height:88, margin:"0 auto"}}>
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="avatar" style={{width:88,height:88, borderRadius:"50%", objectFit:"cover", border:"3px solid rgba(255,207,74,0.3)"}}/>
          ) : (
            <div style={{width:80,height:80, borderRadius:"50%", margin:"0 auto", background:`linear-gradient(135deg, ${profile.track.color}, #ff7a18)`, display:"grid", placeItems:"center", color:"#000", fontWeight:800, fontSize:24}}>{initials(profile.name)}</div>
          )}
          {isMe && (
            <label style={{position:"absolute", bottom:-4, right:-4, width:28, height:28, borderRadius:"50%", background:"#ffcf4a", display:"grid", placeItems:"center", fontSize:12, cursor:"pointer", border:"2px solid #18181b", boxShadow:"0 2px 8px rgba(0,0,0,0.3)"}}>
              📷
              <input type="file" accept="image/*" style={{display:"none"}} onChange={async (e)=>{
                const f=e.target.files?.[0]; if(!f) return;
                if(f.size>400000){ alert("Image too large — max 400KB"); return; }
                const reader=new FileReader();
                reader.onload=async()=>{
                  try{
                    const base=reader.result;
                    await api.uploadAvatar(base);
                    const {user}=await api.me();
                    window.location.reload();
                  }catch(err){ alert(err.response?.data?.error||"Upload failed"); }
                };
                reader.readAsDataURL(f);
              }}/>
            </label>
          )}
        </div>
        <h1 style={{fontSize:24, fontWeight:800, marginTop:12}}>{profile.name}</h1>
        <p style={{color:"#a1a1aa", fontSize:14}}>@{profile.handle}</p>
        {profile.college && <p style={{fontSize:12, color:"#71717a", marginTop:4}}>🎓 {profile.college}</p>}
        <span style={{display:"inline-block", marginTop:12, padding:"6px 12px", borderRadius:999, background:`linear-gradient(90deg, ${profile.track.color}, #ff7a18)`, color:"#000", fontSize:12, fontWeight:600}}>{profile.track.emoji} {profile.track.name}</span>
        {profile.bio ? <p style={{marginTop:12, maxWidth:320, margin:"12px auto 0", fontSize:14}}>{profile.bio}</p> : isMe && <p style={{marginTop:12, color:"#71717a", fontStyle:"italic", fontSize:14}}>Your bio is empty. Add one!</p>}
        <div style={{marginTop:16, display:"flex", justifyContent:"center", gap:8}}>
          {[1,2,3,4,5].map(n=>(
            <button key={n} onClick={()=>!isMe && handleRate(n)} style={{fontSize:20, color: n<= (myStars||Math.round(profile.ratingAvg))?"#ffcf4a":"#3f3f46", background:"none", border:"none", cursor: isMe?"default":"pointer"}}>★</button>
          ))}
        </div>
        <div style={{fontSize:12, color:"#71717a", marginTop:4}}>{profile.ratingAvg?.toFixed(1)||"0.0"} · {profile.ratingCount||0} ratings {isMe?"": "· Tap to rate"}</div>
        <div style={{display:"flex", justifyContent:"center", gap:8, marginTop:16}}>
          {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" style={{padding:"6px 12px", borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", fontSize:12}}>💻 GitHub</a>}
          {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" style={{padding:"6px 12px", borderRadius:12, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", fontSize:12}}>📣 LinkedIn</a>}
        </div>
      </div>

      <div style={{marginTop:24, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16, display:"flex", gap:16, alignItems:"center"}}>
        <StreakRing percent={profile.percent} streak={profile.currentStreak} size={104}/>
        <div style={{flex:1, display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, textAlign:"center"}}>
          <div style={{background:"rgba(255,255,255,0.05)", borderRadius:12, padding:10}}><b style={{fontSize:18}}>{profile.completed}</b><div style={{fontSize:10, color:"#a1a1aa"}}>DONE</div></div>
          <div style={{background:"rgba(255,255,255,0.05)", borderRadius:12, padding:10}}><b style={{fontSize:18}}>{profile.longestStreak}</b><div style={{fontSize:10, color:"#a1a1aa"}}>BEST</div></div>
          <div style={{background:"rgba(255,255,255,0.05)", borderRadius:12, padding:10}}><b style={{fontSize:18}}>{profile.percent}%</b><div style={{fontSize:10, color:"#a1a1aa"}}>DONE</div></div>
        </div>
      </div>

      {isMe ? (
        <div style={{marginTop:24, display:"flex", background:"rgba(0,0,0,0.3)", padding:4, borderRadius:999, border:"1px solid rgba(255,255,255,0.05)"}}>
          {[
            ["overview","Overview"],
            ["analytics","Analytics"],
            ["resume","Resume"],
          ].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{flex:1, padding:8, borderRadius:999, background: tab===id?"#ffcf4a":"transparent", color: tab===id?"#000":"#a1a1aa", border:"none", fontWeight:600, fontSize:14}}>{label}</button>
          ))}
        </div>
      ) : <div style={{height:1, background:"rgba(255,255,255,0.05)", marginTop:24}}/>}

      {(tab==="overview"||!isMe) && (
        <>
          <div style={{marginTop:20, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, padding:16}}>
            <div style={{display:"flex", justifyContent:"space-between", marginBottom:12}}><b>{isMe?"Your":"Their"} 60 days</b><span style={{fontSize:12, color:"#a1a1aa"}}>Day {profile.currentDay} of 60</span></div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(10,1fr)", gap:6}}>
              {displayChallenge.map(p=>{
                const isToday=p.day===profile.currentDay;
                const bg=p.status==="completed"?"#ffcf4a": p.status==="missed"?"rgba(239,68,68,0.3)": isToday?"#fff":"rgba(255,255,255,0.05)";
                const color=p.status==="completed"?"#000": p.status==="missed"?"#fca5a5": isToday?"#000":"#52525b";
                return <div key={p.day} style={{aspectRatio:"1", borderRadius:6, display:"grid", placeItems:"center", fontSize:10, fontWeight:600, background:bg, color, border: isToday?"2px solid #ffcf4a":"none"}}>{p.status==="missed"?"×":p.day}</div>
              })}
            </div>
          </div>
          {isMe && (
            <div style={{marginTop:16, display:"grid", gridTemplateColumns:"1fr 1fr", gap:12}}>
              <Link to="/leaderboard" style={{padding:16, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, display:"flex", gap:12, alignItems:"center"}}>
                <div style={{width:40,height:40, borderRadius:12, background:"rgba(255,176,32,0.1)", display:"grid", placeItems:"center"}}>🏆</div>
                <div><div style={{fontSize:14, fontWeight:600}}>Leaderboard</div><div style={{fontSize:12, color:"#71717a"}}>Track & college</div></div>
              </Link>
              <Link to="/dsa" style={{padding:16, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, display:"flex", gap:12, alignItems:"center"}}>
                <div style={{width:40,height:40, borderRadius:12, background:"rgba(132,204,22,0.1)", display:"grid", placeItems:"center"}}>🧩</div>
                <div><div style={{fontSize:14, fontWeight:600}}>DSA 60</div><div style={{fontSize:12, color:"#71717a"}}>Solve daily</div></div>
              </Link>
            </div>
          )}
        </>
      )}

      {isMe && tab==="analytics" && (
        <div style={{marginTop:20}}>
          <PerformanceDashboard currentDay={profile.currentDay}/>
          <div style={{marginTop:16, padding:16, background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
            <div><div style={{fontSize:14, fontWeight:600}}>Full Leaderboard</div><div style={{fontSize:12, color:"#71717a"}}>See where you stand</div></div>
            <Link to="/leaderboard" style={{padding:"8px 16px", borderRadius:999, background:"#fff", color:"#000", fontSize:12, fontWeight:600}}>View →</Link>
          </div>
        </div>
      )}

      {isMe && tab==="resume" && (
        <div style={{marginTop:20}}>
          <ResumeATS/>
        </div>
      )}

      {isMe && (
        <div style={{marginTop:24}}>
          <Link to="/profile/edit" style={{display:"block", padding:12, borderRadius:12, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", textAlign:"center", color:"#fff"}}>✎ Edit profile</Link>
        </div>
      )}
    </div>
  );
}
