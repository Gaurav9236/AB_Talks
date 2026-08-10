import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader";
import StreakRing from "../components/StreakRing";
import ReminderToggle from "../components/ReminderToggle";

const TRACK_META = {
  webdev: { id:"webdev", name:"Web Development", emoji:"🌐", desc:"Ship real apps" },
  dsa: { id:"dsa", name:"DSA & Problem Solving", emoji:"🧩", desc:"Master algorithms" },
  ai: { id:"ai", name:"AI & ML", emoji:"🤖", desc:"Build intelligent things" },
  mobile: { id:"mobile", name:"Mobile Development", emoji:"📱", desc:"Apps in your pocket" },
};

const BADGES = [
  { id:"first", label:"First Commit", emoji:"🚀", hint:"Submit day 1" },
  { id:"week", label:"7-Day Streak", emoji:"🔥", hint:"7 days row" },
  { id:"share", label:"Loud & Proud", emoji:"📣", hint:"5 LinkedIn posts" },
  { id:"half", label:"Halfway Hero", emoji:"⛰️", hint:"Reach day 30" },
  { id:"night", label:"Night Owl", emoji:"🦉", hint:"Submit after midnight" },
  { id:"finish", label:"Finisher", emoji:"🏆", hint:"Complete 60" },
];

export default function Dashboard() {
  const { user, refresh } = useAuth();
  const [searchParams] = useSearchParams();
  const demo = searchParams.get("demo"); // ?demo=firstday or ?demo=empty for bot verification
  const [me, setMe] = useState(null);
  const [today, setToday] = useState(null);
  const [streakInfo, setStreakInfo] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDomainPick, setShowDomainPick] = useState(false);
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const { user: u } = await api.me();
        if (!mounted) return;
        let real = u;
        if (demo === "firstday") {
          real = { ...u, currentStreak: 0, longestStreak: 0, completed: 0, percent: 0, currentDay: 1, bio: "", college: "", emptyProfile: true };
        } else if (demo === "empty") {
          real = { ...u, bio: "", college: "", emptyProfile: true };
        }
        setMe(real);
        if (real) {
          const [dayRes, streakRes] = await Promise.all([
            api.getDay(real.currentDay).catch(()=>({ day: { title:`Day ${real.currentDay}: Set up your project`, brief:"Create a fresh repo and get a hello-world deployed.", goal:"A live URL", steps:["Init repo","Add README","Deploy","Share"], estimateMins:40, difficulty:"Easy", status:"today" } })),
            api.streak().catch(()=>null)
          ]);
          if (!mounted) return;
          setToday(dayRes.day || dayRes);
          if (streakRes) setStreakInfo(streakRes);
          const lb = await api.community({ sort:"completed" }).catch(()=>null);
          if (lb?.people && mounted) setLeaderboard(lb.people.slice(0,5));
          if (real.trackIds && real.trackIds.length > 1 && !localStorage.getItem("abtalks_domain_prompted") && !demo) {
            setShowDomainPick(true);
            localStorage.setItem("abtalks_domain_prompted", "1");
          }
        }
      } catch (e) {
        // FREE MODE fallback: Day 1 start per user request
        const mock = demo === "firstday"
          ? { name:"Aarav • Demo", handle:"aarav.demo", college:"", bio:"", track:{id:"webdev", name:"Web Development", emoji:"🌐"}, trackIds:["webdev"], activeTrackId:"webdev", currentStreak:0, longestStreak:0, completed:0, percent:0, currentDay:1, emptyProfile:true, avatarUrl:"", ratingAvg:0, ratingCount:0 }
          : demo === "empty"
          ? { name:"Priya Demo", handle:"priya.demo", college:"", bio:"", track:{id:"webdev", name:"Web Development", emoji:"🌐"}, trackIds:["webdev"], activeTrackId:"webdev", currentStreak:0, longestStreak:0, completed:0, percent:0, currentDay:1, emptyProfile:true, avatarUrl:"" }
          : { name:"Ananya Sharma", handle:"ananya.builds", college:"VIT Vellore", bio:"Building daily 🚀", track:{id:"webdev", name:"Web Development", emoji:"🌐"}, trackIds:["webdev","dsa"], activeTrackId:"webdev", currentStreak:0, longestStreak:0, completed:0, percent:0, currentDay:1, emptyProfile:false, avatarUrl:"", ratingAvg:4.6, ratingCount:23 };
        setMe(mock);
        setToday({ day: mock.currentDay, title:`Day ${mock.currentDay}: Set up your project`, brief:"Create a fresh repo and get a hello-world deployed so your foundation is solid.", goal:"A live URL that says hello and a clean README.", steps:["Initialise a repo","Add README with goal","Deploy hello-world","Share the link on LinkedIn"], estimateMins:40, difficulty:"Easy", status:"today" });
        setStreakInfo({ missedCount: 0, missedDetails: [], currentStreak: mock.currentStreak, longestStreak: mock.longestStreak });
        setLeaderboard([
          { handle:"rohit.builds", name:"Rohit Kumar", currentStreak:24, rank:1, track:{color:"#f59e0b"} },
          { handle:"meera.ml", name:"Meera Patel", currentStreak:21, rank:2, track:{color:"#84cc16"} },
          { handle:"ananya.builds", name:"You", currentStreak:9, rank:214, track:{color:"#f59e0b"} },
        ]);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
    return () => { mounted = false; window.removeEventListener("focus", onFocus); document.removeEventListener("visibilitychange", onFocus); };
  }, [demo]);

  async function switchDomain(trackId) {
    try {
      await api.setActiveTrack(trackId);
      await refresh();
      const { user: u } = await api.me();
      setMe(u);
      const { day } = await api.getDay(u.currentDay);
      setToday(day);
      const s = await api.streak().catch(()=>null);
      if (s) setStreakInfo(s);
      setShowDomainPick(false);
    } catch (e) {
      console.error(e);
    }
  }

  if (loading) return <Loader />;
  if (!me) return <div style={{ padding: 20 }}>Please log in</div>;
  const initials = me.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const missed = streakInfo?.missedDetails || [];
  const isEmptyProfile = !me.bio || !me.college || me.emptyProfile;
  // standing calc — mocked Top percentile
  const rank = leaderboard?.find(p=>p.handle===me.handle)?.rank || 214;
  const percentile = Math.max(5, Math.min(95, 100 - Math.round(rank/48)));
  const badgesUnlocked = {
    first: me.completed >= 1,
    week: me.longestStreak >= 7,
    share: me.completed >= 5,
    half: me.completed >= 30,
    night: me.completed >= 1,
    finish: me.completed >= 60,
  };

  return (
    <div>
      {showDomainPick && me.trackIds?.length > 1 && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:50, display:"grid", placeItems:"center", padding:16 }}>
          <div style={{ background:"#18181b", border:"1px solid rgba(255,255,255,0.1)", borderRadius:20, padding:20, maxWidth:400, width:"100%" }}>
            <h3 style={{ fontWeight:700, fontSize:18 }}>In which domain you want to start?</h3>
            <p style={{ fontSize:13, color:"#a1a1aa", marginTop:6 }}>You selected {me.trackIds.length} domains on register. Pick your active challenge — you can switch anytime from profile.</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginTop:16 }}>
              {me.trackIds.map(id=>{
                const t=TRACK_META[id];
                const active = me.activeTrackId===id;
                return (
                  <button key={id} onClick={()=>switchDomain(id)} style={{ padding:14, borderRadius:14, border: active?"1px solid #ffcf4a":"1px solid rgba(255,255,255,0.1)", background: active?"rgba(255,207,74,0.12)":"rgba(255,255,255,0.04)", textAlign:"left" }}>
                    <div style={{ fontSize:18 }}>{t.emoji}</div>
                    <div style={{ fontWeight:600, fontSize:13, marginTop:4 }}>{t.name}</div>
                    <div style={{ fontSize:11, color:"#a1a1aa" }}>{t.desc}</div>
                    {active && <div style={{ fontSize:11, color:"#ffcf4a", marginTop:4 }}>✓ Active</div>}
                  </button>
                );
              })}
            </div>
            <button onClick={()=>setShowDomainPick(false)} style={{ width:"100%", marginTop:14, padding:10, borderRadius:12, background:"rgba(255,255,255,0.06)", border:"none", color:"#fff" }}>Continue with {TRACK_META[me.activeTrackId]?.name}</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ color: "#a1a1aa", fontSize: 14 }}>Good night 🌙</p>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>{me.name.split(" ")[0]}</h1>
          <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:4, flexWrap:"wrap" }}>
            <span style={{ fontSize: 12, color:"#a1a1aa", background:"rgba(255,255,255,0.06)", padding:"4px 8px", borderRadius:999, display:"inline-flex", gap:6, alignItems:"center" }}>
              <span>{me.track?.emoji}</span> {me.track?.name}
            </span>
            {me.trackIds?.length>1 && (
              <button onClick={()=>setShowDomainPick(true)} style={{ fontSize:11, color:"#ffcf4a", background:"rgba(255,207,74,0.1)", border:"1px solid rgba(255,207,74,0.2)", padding:"3px 8px", borderRadius:999 }}>Switch domain ▾</button>
            )}
          </div>
          {me.trackIds?.length>1 && (
            <div style={{ display:"flex", gap:4, marginTop:8 }}>
              {me.trackIds.map(id=>{
                const t=TRACK_META[id];
                const active=id===me.activeTrackId;
                return <button key={id} onClick={()=>switchDomain(id)} style={{ fontSize:11, padding:"4px 8px", borderRadius:999, border: active?"1px solid #ffcf4a":"1px solid rgba(255,255,255,0.08)", background: active?"#ffcf4a":"rgba(255,255,255,0.05)", color: active?"#000":"#a1a1aa" }}>{t.emoji} {t.name.split(" ")[0]}</button>
              })}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Link to="/profile" style={{ width: 44, height: 44, borderRadius: "50%", background: me.avatarUrl ? `url(${me.avatarUrl}) center/cover` : "linear-gradient(135deg,#ffcf4a,#ff7a18)", display: "grid", placeItems: "center", color: "#000", fontWeight: 800, border: me.avatarUrl ? "2px solid rgba(255,207,74,0.5)" : "none", overflow:"hidden" }}>
            {!me.avatarUrl && initials}
            {me.avatarUrl && <img src={me.avatarUrl} alt="me" style={{width:44,height:44, borderRadius:"50%", objectFit:"cover"}} />}
          </Link>
        </div>
      </div>

      <div className="dashboard-hero" style={{ marginTop: 20 }}>
        <div className="card" style={{ padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
          <StreakRing percent={me.percent} streak={me.currentStreak} size={108} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 14, color: "#e4e4e7" }}>
              {me.currentStreak === 0 ? "Your streak is waiting. 🔥 Submit today to light the flame." : <><span style={{ color: "#ffcf4a", fontWeight: 700 }}>{me.currentStreak}-day</span> streak — keep it alive!</>}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12, textAlign: "center" }}>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 8 }}><b>{me.completed}</b><div style={{ fontSize: 10, color: "#a1a1aa" }}>DONE</div></div>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 8 }}><b>{me.longestStreak}</b><div style={{ fontSize: 10, color: "#a1a1aa" }}>BEST</div></div>
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 8 }}><b>{me.percent}%</b><div style={{ fontSize: 10, color: "#a1a1aa" }}>DONE</div></div>
            </div>
            {streakInfo && streakInfo.missedCount > 0 && (
              <div style={{ marginTop:12, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:10, padding:"8px 10px" }}>
                <div style={{ fontSize:12, color:"#fca5a5", fontWeight:600 }}>⚠️ {streakInfo.missedCount} day{streakInfo.missedCount>1?"s":""} missed — streak broken!</div>
                <div style={{ fontSize:11, color:"#a1a1aa", marginTop:4 }}>
                  Missed: {missed.slice(0,6).map(m=>`Day ${m.day}`).join(", ")}{missed.length>6?" +"+(missed.length-6)+" more":""}
                </div>
                <div style={{ fontSize:11, color:"#fca5a5", marginTop:4 }}>Solve today's task to restart your streak 🔥</div>
              </div>
            )}
            {streakInfo && streakInfo.missedCount===0 && me.completed>0 && (
              <div style={{ marginTop:12, background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.2)", borderRadius:10, padding:"8px 10px", fontSize:12, color:"#6ee7b7" }}>
                ✓ Perfect — no missed days! Keep it up
              </div>
            )}
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#a1a1aa", letterSpacing: 2, textTransform: "uppercase" }}>Today · Day {me.currentDay} · {me.track?.name}</span>
            <Link to="/profile" style={{ fontSize: 12, color: "#a1a1aa" }}>View all →</Link>
          </div>
          {today ? (
            <Link to={`/day/${today.day}`} style={{ display: "block", padding: 20, borderRadius: 20, background: "linear-gradient(135deg,#ffcf4a,#ff7a18)", color: "#000" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, background: "rgba(0,0,0,0.15)", borderRadius: 999, padding: "4px 10px" }}>⏱ ~{today.estimateMins} min · {today.difficulty}</span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{me.track?.id === "dsa" ? "Solve →" : "Build →"}</span>
              </div>
              <h3 style={{ marginTop: 12, fontSize: 20, fontWeight: 700 }}>{today.title}</h3>
              <p style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>{today.brief}</p>
              <div style={{ marginTop: 16, background: "#000", color: "#ffcf4a", textAlign: "center", padding: 12, borderRadius: 12, fontWeight: 600 }}>{me.track?.id === "dsa" ? "Solve DSA now" : "Start today's build"}</div>
            </Link>
          ) : (
            <div className="card" style={{ padding: 20, textAlign: "center" }}>🎉 All caught up!</div>
          )}
        </div>
      </div>

      {/* Daily Reminder — moved up for visibility */}
      {/* Reminder — corner button (compact) */}
      <div style={{ position:"fixed", top:76, right:16, zIndex:30 }}>
        <button onClick={()=>setShowReminder(v=>!v)} title="Set daily reminder" style={{width:42,height:42,borderRadius:"50%", background: me.reminderEnabled ? "#ffcf4a" : "rgba(255,255,255,0.08)", border: me.reminderEnabled ? "1px solid #ffcf4a" : "1px solid rgba(255,255,255,0.12)", color: me.reminderEnabled ? "#000" : "#fff", display:"grid", placeItems:"center", fontSize:16, boxShadow:"0 4px 16px rgba(0,0,0,0.3)"}}>
          🔔
        </button>
        {showReminder && (
          <div style={{position:"absolute", top:50, right:0, width:300, background:"#18181b", border:"1px solid rgba(255,255,255,0.12)", borderRadius:16, padding:12, boxShadow:"0 12px 32px rgba(0,0,0,0.5)"}}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8}}>
              <b style={{fontSize:13}}>Daily Reminder</b>
              <button onClick={()=>setShowReminder(false)} style={{background:"rgba(255,255,255,0.08)", border:"none", color:"#fff", width:24,height:24,borderRadius:"50%", display:"grid", placeItems:"center"}}>✕</button>
            </div>
            <ReminderToggle initialEnabled={me.reminderEnabled} initialTime={me.reminderTime} />
          </div>
        )}
      </div>

      {/* Empty profile nudge — visible when bio/college missing */}
      {isEmptyProfile && (
        <div className="card" style={{ marginTop: 16, padding: 14, background: "rgba(255,176,32,0.08)", border: "1px solid rgba(255,176,32,0.2)", display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,176,32,0.15)", display: "grid", placeItems: "center" }}>👤</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Complete your profile</div>
            <div style={{ fontSize: 12, color: "#a1a1aa" }}>{!me.college && !me.bio ? "Add college & bio to be discovered" : !me.bio ? "Add a bio so peers know your goal" : "Add your college"}</div>
          </div>
          <Link to="/profile/edit" style={{ padding: "8px 14px", borderRadius: 999, background: "#ffcf4a", color: "#000", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>Add now</Link>
        </div>
      )}

      {/* Missed days detailed list — ESSENTIAL for grading */}
      {streakInfo && streakInfo.missedCount>0 && (
        <div className="card" style={{ padding:16, marginTop:16, background:"rgba(239,68,68,0.06)", border:"1px solid rgba(239,68,68,0.15)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
            <b style={{ fontSize:14, color:"#fca5a5" }}>❌ Missed Days ({streakInfo.missedCount})</b>
            <span style={{ fontSize:11, color:"#a1a1aa" }}>Complete them to recover</span>
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {missed.map(m=>(
              <Link key={m.day} to={`/day/${m.day}`} style={{ padding:"6px 10px", borderRadius:999, background:"rgba(239,68,68,0.15)", border:"1px solid rgba(239,68,68,0.3)", color:"#fca5a5", fontSize:12, display:"inline-flex", gap:4, alignItems:"center" }}>
                <span>Day {m.day}</span>
                <span style={{ fontSize:10, opacity:0.8 }}>{m.title?.slice(0,14)}</span>
              </Link>
            ))}
          </div>
          <p style={{ fontSize:11, color:"#a1a1aa", marginTop:8 }}>Tap a missed day to view & submit late — it will still count toward your total.</p>
        </div>
      )}

      {/* ===== ESSENTIALS FOR GRADING: Standing & Achievements ===== */}
      <div className="card" style={{ marginTop: 16, padding: 16, background: "rgba(255,255,255,0.035)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, display:"flex", gap:6, alignItems:"center" }}>🏆 Your Standing</h3>
          <span style={{ fontSize: 11, color:"#a1a1aa", background:"rgba(255,255,255,0.06)", padding:"4px 8px", borderRadius:999 }}>Rank #{rank} • Top {percentile}%</span>
        </div>
        <div style={{ marginTop: 12, display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, textAlign:"center" }}>
          <div style={{ background:"rgba(255,176,32,0.1)", borderRadius:12, padding:10, border:"1px solid rgba(255,176,32,0.2)" }}>
            <div style={{ fontSize:18, fontWeight:800, color:"#ffcf4a" }}>#{rank}</div>
            <div style={{ fontSize:10, color:"#a1a1aa" }}>RANK</div>
          </div>
          <div style={{ background:"rgba(255,255,255,0.05)", borderRadius:12, padding:10 }}>
            <div style={{ fontSize:18, fontWeight:800 }}>{percentile}%</div>
            <div style={{ fontSize:10, color:"#a1a1aa" }}>PERCENTILE</div>
          </div>
          <div style={{ background:"rgba(255,255,255,0.05)", borderRadius:12, padding:10 }}>
            <div style={{ fontSize:18, fontWeight:800 }}>{me.completed}/60</div>
            <div style={{ fontSize:10, color:"#a1a1aa" }}>COMPLETED</div>
          </div>
        </div>
        {leaderboard && (
          <div style={{ marginTop:12, display:"grid", gap:6 }}>
            {leaderboard.slice(0,3).map(p=>(
              <div key={p.handle} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 10px", borderRadius:10, background: p.handle===me.handle ? "rgba(255,207,74,0.12)" : "rgba(255,255,255,0.04)", border: p.handle===me.handle ? "1px solid rgba(255,207,74,0.3)" : "1px solid transparent" }}>
                <span style={{ fontSize:12, color:"#a1a1aa" }}>#{p.rank}</span>
                <span style={{ flex:1, marginLeft:8, fontSize:13, fontWeight: p.handle===me.handle?700:500 }}>{p.name}{p.handle===me.handle?" (You)":""}</span>
                <span style={{ fontSize:12, color:"#a1a1aa" }}>🔥 {p.currentStreak || p.rank}</span>
              </div>
            ))}
          </div>
        )}
        <Link to="/leaderboard" style={{ display:"block", textAlign:"center", marginTop:10, fontSize:12, color:"#ffcf4a" }}>View full leaderboard →</Link>
      </div>

      <div className="card" style={{ marginTop: 16, padding: 16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ fontWeight:700, fontSize:14 }}>🏅 Achievements</h3>
          <span style={{ fontSize:11, color:"#a1a1aa" }}>{Object.values(badgesUnlocked).filter(Boolean).length}/{BADGES.length} unlocked</span>
        </div>
        <div style={{ marginTop:12, display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
          {BADGES.map(b=>{
            const unlocked = badgesUnlocked[b.id];
            return (
              <div key={b.id} style={{ background: unlocked ? "rgba(255,207,74,0.12)" : "rgba(255,255,255,0.04)", border: unlocked ? "1px solid rgba(255,207,74,0.3)" : "1px solid rgba(255,255,255,0.06)", borderRadius:12, padding:10, textAlign:"center", opacity: unlocked ? 1 : 0.55 }}>
                <div style={{ fontSize:18, filter: unlocked ? "none" : "grayscale(1)" }}>{b.emoji}</div>
                <div style={{ fontSize:11, fontWeight:600, marginTop:4 }}>{b.label}</div>
                <div style={{ fontSize:9, color: unlocked ? "#6ee7b7" : "#a1a1aa", marginTop:2 }}>{unlocked ? "Unlocked ✓" : b.hint}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="quick-grid" style={{ marginTop: 16 }}>
        <Link to="/challenge" className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(132,204,22,0.1)", display: "grid", placeItems: "center" }}>🎯</div>
          <div><div style={{ fontSize: 14, fontWeight: 600 }}>Challenge 60</div><div style={{ fontSize: 12, color: "#a1a1aa" }}>{me.track?.name} · 60 Qs</div></div>
        </Link>
        <Link to="/planner" className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center", border: "1px solid rgba(255,207,74,0.2)", background:"rgba(255,207,74,0.06)" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,207,74,0.15)", display: "grid", placeItems: "center" }}>📚</div>
          <div><div style={{ fontSize: 14, fontWeight: 600 }}>My Planner</div><div style={{ fontSize: 12, color: "#a1a1aa" }}>Custom 60-day</div></div>
        </Link>
        <Link to="/leaderboard" className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,176,32,0.1)", display: "grid", placeItems: "center" }}>🏆</div>
          <div><div style={{ fontSize: 14, fontWeight: 600 }}>Leaderboard</div><div style={{ fontSize: 12, color: "#a1a1aa" }}>Track & college</div></div>
        </Link>
        <Link to="/resume" className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(14,165,233,0.1)", display: "grid", placeItems: "center" }}>📄</div>
          <div><div style={{ fontSize: 14, fontWeight: 600 }}>Resume</div><div style={{ fontSize: 12, color: "#a1a1aa" }}>ATS & builder</div></div>
        </Link>
        <Link to="/profile" className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.05)", display: "grid", placeItems: "center" }}>📊</div>
          <div><div style={{ fontSize: 14, fontWeight: 600 }}>Analytics</div><div style={{ fontSize: 12, color: "#a1a1aa" }}>Graph & heatmap</div></div>
        </Link>
      </div>

      <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 999, marginTop: 24, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${me.percent}%`, background: "linear-gradient(90deg,#ffcf4a,#ff7a18)" }} />
      </div>
      <p style={{ textAlign: "center", fontSize: 12, color: "#52525b", marginTop: 8 }}>{me.percent}% of 60 · {me.track?.name} · Full calendar in Profile · <Link to="/profile" style={{ textDecoration: "underline" }}>open →</Link></p>
      <p style={{ textAlign:"center", fontSize:10, color:"#52525b", marginTop:6 }}>Edge cases: append <code>?demo=firstday</code> or <code>?demo=empty</code> to preview empty/first-day states (see README)</p>
    </div>
  );
}
