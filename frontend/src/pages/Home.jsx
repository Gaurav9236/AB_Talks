import { Link } from "react-router-dom";
import Footer from "../components/Footer";

const steps = [
  ["1", "Pick your track", "Web, AI, Mobile or DSA."],
  ["2", "Build something daily", "A small win every day."],
  ["3", "Post your proof", "GitHub commit + LinkedIn post."],
  ["4", "Get seen by recruiters", "60 days beats a resume."],
];

const stats = [
  ["2,400+", "students building daily"],
  ["60", "days of consistency"],
  ["212K+", "proofs submitted"],
  ["500+", "colleges across India"],
];

export default function Home() {
  return (
    <div className="container">
      <div className="row between">
        <Link to="/" className="row" style={{ gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#ffb020,#ff7a18)", display: "grid", placeItems: "center", color: "#000", fontWeight: 800 }}>A</div>
          <b>ABTalks</b>
        </Link>
        <Link to="/dashboard" className="badge chip-amber">Open Dashboard →</Link>
      </div>

      <section style={{ marginTop: 40 }}>
        <span className="badge chip-amber">🔥 The 60-Day Build Challenge</span>
        <h1 className="h1" style={{ marginTop: 18 }}>
          Build every day.<br />
          <span className="amber">Get seen for real.</span>
        </h1>
        <p className="muted" style={{ marginTop: 14, lineHeight: 1.6 }}>
          Made for Indian college students. Ship a little something every night, keep a
          public streak, and turn 60 days of proof into a portfolio recruiters notice. No login needed — just start.
        </p>
        <div className="grid" style={{ marginTop: 22 }}>
          <Link to="/dashboard"><button className="btn btn-primary">Start the 60-day challenge — Free</button></Link>
          <Link to="/challenge"><button className="btn btn-ghost">Browse challenges →</button></Link>
        </div>
        <p className="muted" style={{ marginTop: 10, fontSize: 12, textAlign: "center" }}>Free forever • No login required • Mocked data — feels real</p>
      </section>

      <section style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {stats.map(([value, label]) => (
          <div key={label} className="card" style={{ padding: 14, textAlign: "center", background: "rgba(255,176,32,0.06)", border: "1px solid rgba(255,176,32,0.15)" }}>
            <div style={{ fontWeight: 800, fontSize: 18, color: "#ffcf4a" }}>{value}</div>
            <div style={{ fontSize: 11, color: "#a1a1aa", marginTop: 2, lineHeight: 1.3 }}>{label}</div>
          </div>
        ))}
      </section>

      <div className="muted" style={{ textAlign: "center", fontSize: 11, marginTop: 12, letterSpacing: 0.5 }}>TRUSTED BY STUDENTS FROM</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 8, fontSize: 12, color: "#71717a", flexWrap: "wrap" }}>
        <span>IIT Bombay</span><span>•</span><span>NIT Trichy</span><span>•</span><span>VIT</span><span>•</span><span>BITS Pilani</span>
      </div>

      <section style={{ marginTop: 32 }}>
        <h2 className="h2">How it works</h2>
        <div className="grid" style={{ marginTop: 14 }}>
          {steps.map(([n, t, b]) => (
            <div key={n} className="card row" style={{ padding: 16, gap: 12 }}>
              <div className="badge chip-amber" style={{ width: 32, height: 32, justifyContent: "center" }}>{n}</div>
              <div>
                <b>{t}</b>
                <p className="muted" style={{ fontSize: 14 }}>{b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ marginTop: 28, padding: 16, background: "rgba(255,255,255,0.03)", borderLeft: "3px solid #ffcf4a" }}>
        <div style={{ color: "#ffcf4a", fontSize: 14 }}>★★★★★ <span style={{ color: "#a1a1aa", fontSize: 12 }}>4.8/5 from 1,200+ builders</span></div>
        <p style={{ marginTop: 10, fontStyle: "italic", lineHeight: 1.5 }}>"I went from zero commits to a 42-day streak. Got my first internship call because a recruiter saw my daily LinkedIn posts. ABTalks made consistency effortless."</p>
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#ffcf4a,#ff7a18)", display: "grid", placeItems: "center", color: "#000", fontWeight: 700 }}>AS</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Ananya Sharma</div>
            <div className="muted" style={{ fontSize: 12 }}>VIT Vellore • 38 day streak</div>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 32, textAlign: "center" }}>
        <h2 className="h2">Your future self starts tonight.</h2>
        <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>Join 2,400+ builders who code after college, every night.</p>
        <Link to="/dashboard"><button className="btn btn-primary" style={{ marginTop: 16 }}>Open dashboard — Day 12 ready</button></Link>
        <p className="muted" style={{ marginTop: 8, fontSize: 12 }}>Mocked data — no account needed (per PS)</p>
      </section>
      <Footer />
    </div>
  );
}
