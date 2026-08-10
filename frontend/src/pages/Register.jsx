import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const TRACKS = [
  { id: "webdev", name: "Web Development", emoji: "🌐" },
  { id: "ai", name: "AI & ML", emoji: "🤖" },
  { id: "mobile", name: "Mobile", emoji: "📱" },
  { id: "dsa", name: "DSA", emoji: "🧩" },
];

export default function Register() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const [f, setF] = useState({ name: "", email: "", password: "", college: "", trackIds: ["webdev"] });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function toggleTrack(id) {
    setF(prev => {
      const has = prev.trackIds.includes(id);
      let next;
      if (has) {
        // keep at least one
        if (prev.trackIds.length === 1) return prev;
        next = prev.trackIds.filter(x => x !== id);
      } else {
        next = [...prev.trackIds, id];
      }
      return { ...prev, trackIds: next };
    });
  }

  async function submit(e) {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      await api.register({ ...f, trackIds: f.trackIds, trackId: f.trackIds[0] });
      await refresh();
      // After register, if multiple tracks, we will ask which to start on dashboard
      nav("/dashboard");
    } catch (e) {
      const msg = e.response?.data?.error || e.message || "";
      if (!e.response) {
        setErr("Backend not reachable. Is `cd mern/backend && npm run dev` running? Check MONGO_URI in backend/.env and that MongoDB is started.");
      } else {
        setErr(msg || "Something went wrong.");
      }
      console.error(e);
    } finally { setLoading(false); }
  }

  return (
    <div className="container">
      <h1 className="h1">Start your 60 days</h1>
      <p className="muted" style={{ marginTop: 8 }}>Choose domains you care about — you can start with one and switch anytime.</p>
      <form onSubmit={submit} style={{ marginTop: 24, display: "grid", gap: 16 }}>
        <div><label className="label">Full name</label><input className="input" value={f.name} onChange={set("name")} placeholder="Ananya Sharma" required /></div>
        <div><label className="label">Email</label><input className="input" type="email" value={f.email} onChange={set("email")} placeholder="you@college.edu" required /></div>
        <div><label className="label">Password</label><input className="input" type="password" value={f.password} onChange={set("password")} placeholder="At least 6 characters" required minLength={6} /></div>
        <div><label className="label">College (optional)</label><input className="input" value={f.college} onChange={set("college")} placeholder="VIT Vellore" /></div>
        <div>
          <label className="label">Pick your domains <span style={{ color: "#a1a1aa", fontWeight: 400 }}>(multiple — tap to select)</span></label>
          <div className="grid grid-2" style={{ marginTop: 8 }}>
            {TRACKS.map((t) => {
              const active = f.trackIds.includes(t.id);
              return (
                <button type="button" key={t.id} onClick={() => toggleTrack(t.id)}
                  className="card" style={{
                    padding: 12, textAlign: "left", color: "#e4e4e7", position: "relative",
                    borderColor: active ? "rgba(255,176,32,.8)" : undefined,
                    background: active ? "rgba(255,176,32,.12)" : undefined
                  }}>
                  <span style={{ fontSize: 18 }}>{t.emoji}</span>
                  <div style={{ fontSize: 13, marginTop: 4, fontWeight: active ? 600 : 400 }}>{t.name}</div>
                  {active && <span style={{ position: "absolute", top: 8, right: 8, background: "#ffcf4a", color: "#000", borderRadius: 999, width: 18, height: 18, display: "grid", placeItems: "center", fontSize: 10 }}>✓</span>}
                </button>
              );
            })}
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>Selected: {f.trackIds.map(id => TRACKS.find(t=>t.id===id)?.name).join(", ")} — you’ll be asked which to start first.</p>
        </div>
        {err && <p className="err" style={{ background: "rgba(239,68,68,.1)", padding: 12, borderRadius: 12, border: "1px solid rgba(239,68,68,.2)" }}>{err}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Please wait…" : "Create account & start"}</button>
      </form>
      <p className="muted" style={{ textAlign: "center", marginTop: 20 }}>
        Already have an account? <Link to="/login" className="amber">Log in</Link>
      </p>
    </div>
  );
}
