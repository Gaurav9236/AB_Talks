import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const items = [
  { to: "/dashboard", label: "Home", icon: "🏠" },
  { to: "/community", label: "Friends", icon: "👥" },
  { to: "/profile", label: "Profile", icon: "🙂" },
];

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return null;
  return (
    <nav className="bottomnav glass">
      {items.map((it) => (
        <Link
          key={it.to}
          to={it.to}
          className={`navitem ${pathname.startsWith(it.to) ? "active" : ""}`}
        >
          <span style={{ fontSize: 18 }}>{it.icon}</span>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
