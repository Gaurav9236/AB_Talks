import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import Loader from "../components/Loader";

const TRACKS = [
  { id: "webdev", name: "Web Development", emoji: "🌐" },
  { id: "ai", name: "AI & ML", emoji: "🤖" },
  { id: "mobile", name: "Mobile", emoji: "📱" },
  { id: "dsa", name: "DSA", emoji: "🧩" },
];

export default function ProfileEdit() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", college: "", bio: "", trackIds: ["webdev"], githubUrl: "", linkedinUrl: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.me().then(({ user: u }) => {
      if (!u) return;
      setForm({
        name: u.name || "",
        college: u.college || "",
        bio: u.bio || "",
        trackIds: u.trackIds || [u.trackId || "webdev"],
        githubUrl: u.githubUrl || "",
        linkedinUrl: u.linkedinUrl || "",
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  function toggleTrack(id){
    setForm(prev=>{
      const has=prev.trackIds.includes(id);
      let next;
      if(has){
        if(prev.trackIds.length===1) return prev;
        next=prev.trackIds.filter(x=>x!==id);
      } else {
        next=[...prev.trackIds, id];
      }
      return {...prev, trackIds: next};
    });
  }

  async function save(e) {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      await api.updateProfile({ ...form, trackIds: form.trackIds, trackId: form.trackIds[0] });
      navigate("/profile");
    } catch (e) {
      setErr(e.response?.data?.error || "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <Link to="/profile" style={{ color: "#a1a1aa", fontSize: 14 }}>← Back</Link>
        <h1 style={{ fontSize: 18, fontWeight: 700 }}>Edit profile</h1>
      </div>

      <form onSubmit={save} style={{ display: "grid", gap: 14, background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 16 }}>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>Full Name</label>
          <input value={form.name} onChange={set("name")} placeholder="Your name" required style={{ width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }} />
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>College</label>
          <input value={form.college} onChange={set("college")} placeholder="Your college" style={{ width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }} />
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>Bio</label>
          <textarea value={form.bio} onChange={set("bio")} placeholder="Tell about yourself" rows={3} style={{ width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", resize: "none" }} />
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>Domains <span style={{ fontWeight:400 }}>(multiple — tap to select)</span></label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
            {TRACKS.map(t => {
              const active=form.trackIds.includes(t.id);
              return (
                <button key={t.id} type="button" onClick={() => toggleTrack(t.id)} style={{ padding: 12, borderRadius: 12, border: active ? "1px solid #ffcf4a" : "1px solid rgba(255,255,255,0.1)", background: active ? "rgba(255,207,74,0.15)" : "rgba(255,255,255,0.03)", color: active ? "#ffcf4a" : "#d4d4d8", display: "flex", gap: 8, alignItems: "center", position:"relative" }}>
                  <span>{t.emoji}</span> {t.name}
                  {active && <span style={{ position:"absolute", top:6, right:6, background:"#ffcf4a", color:"#000", borderRadius:999, width:16, height:16, display:"grid", placeItems:"center", fontSize:10 }}>✓</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>GitHub URL</label>
          <input value={form.githubUrl} onChange={set("githubUrl")} placeholder="https://github.com/you" style={{ width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }} />
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#a1a1aa" }}>LinkedIn URL</label>
          <input value={form.linkedinUrl} onChange={set("linkedinUrl")} placeholder="https://linkedin.com/in/you" style={{ width: "100%", marginTop: 6, padding: "10px 12px", borderRadius: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" }} />
        </div>

        {err && <div style={{ padding: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, color: "#fca5a5", fontSize: 12 }}>{err}</div>}

        <button type="submit" disabled={saving} style={{ padding: 12, borderRadius: 12, background: "linear-gradient(90deg,#ffcf4a,#ff7a18)", color: "#000", fontWeight: 700, border: "none", opacity: saving ? 0.6 : 1 }}>
          {saving ? "Saving..." : "Save changes"}
        </button>
        <Link to="/profile" style={{ textAlign: "center", color: "#a1a1aa", fontSize: 13, padding: 8, display: "block" }}>Cancel</Link>
      </form>
    </div>
  );
}
