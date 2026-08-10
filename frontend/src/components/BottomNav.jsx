import { Link, useLocation } from "react-router-dom";

const items = [
  { to: "/dashboard", label: "Home", icon: "🏠", match: (p) => p === "/dashboard" },
  { to: "/day/12", label: "Today", icon: "⚡", match: (p) => p.startsWith("/day") },
  { to: "/challenge", label: "Challenge", icon: "🎯", match: (p) => p.startsWith("/challenge") || p.startsWith("/dsa") },
  { to: "/leaderboard", label: "Leaderboard", icon: "🏆", match: (p) => p.startsWith("/leaderboard") || p.startsWith("/community") },
  { to: "/profile", label: "You", icon: "🙂", match: (p) => p === "/profile" || p.startsWith("/u/") },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="mobile-nav glass">
      {items.map((it) => {
        const active = it.match(pathname);
        return (
          <Link key={it.to} to={it.to} className={`navitem ${active ? "active" : ""}`}>
            <span style={{ fontSize: 16 }}>{it.icon}</span>
            <span style={{ fontSize: 9, fontWeight: 500 }}>{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
