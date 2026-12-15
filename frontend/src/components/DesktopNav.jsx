import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: "🏠", match: (p) => p === "/dashboard" },
  { to: "/day/12", label: "Today", icon: "⚡", match: (p) => p.startsWith("/day") },
  { to: "/challenge", label: "Challenge 60", icon: "🎯", match: (p) => p.startsWith("/challenge") || p.startsWith("/dsa") },
  { to: "/leaderboard", label: "Leaderboard", icon: "🏆", match: (p) => p.startsWith("/leaderboard") },
  { to: "/resume", label: "Resume", icon: "📄", match: (p) => p.startsWith("/resume") },
  { to: "/profile", label: "Profile", icon: "🙂", match: (p) => p.startsWith("/profile") || p.startsWith("/u/") },
];

export default function DesktopNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const todayDay = user?.currentDay || 1;
  return (
    <header className="desktop-nav" style={{ position: "sticky", top: 0, zIndex: 30, background: "rgba(11,11,15,0.92)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="desktop-nav-inner">
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#ffcf4a,#ff7a18)", display: "grid", placeItems: "center", color: "#000", fontWeight: 800 }}>A</div>
          <span style={{ fontWeight: 700 }}>ABTalks</span>
          <span style={{ fontSize: 11, color: "#a1a1aa", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 999, padding: "2px 8px" }}>60-Day Challenge</span>
        </Link>
        <nav className="desktop-nav-links" style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {items.map((it) => {
            const active = it.match(pathname);
            const to = it.to === "/day/12" ? `/day/${todayDay}` : it.to;
            return (
              <Link key={it.to} to={to} className={`desktop-nav-link ${active ? "active" : ""}`}>
                <span>{it.icon}</span> {it.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
