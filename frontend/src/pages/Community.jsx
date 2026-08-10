import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Loader from "../components/Loader";

const initials = (n) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function Community() {
  const { user } = useAuth();
  const [people, setPeople] = useState(null);
  useEffect(() => { api.community().then((d) => setPeople(d.people)).catch(() => setPeople([])); }, []);
  if (!people) return <Loader />;

  return (
    <div>
      <h1 className="h1">Builders</h1>
      <p className="muted" style={{ marginTop: 6 }}>{people.length} students building. Tap anyone to see their journey.</p>
      <div style={{ marginTop: 20, display: "grid", gap: 10 }}>
        {people.map((p) => {
          const you = p.id === user.id;
          return (
            <Link key={p.id} to={you ? "/profile" : `/u/${p.handle}`} className="card row" style={{ padding: 14, gap: 12 }}>
              <span className="muted" style={{ fontSize: 12, width: 24, textAlign: "center" }}>#{p.rank}</span>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: `linear-gradient(135deg, ${p.track.color}, #ff7a18)`, display: "grid", placeItems: "center", color: "#000", fontWeight: 800 }}>{initials(p.name)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6 }}><b style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{you ? "You" : p.name}</b><span>{p.track.emoji}</span></div>
                <div className="muted" style={{ fontSize: 12 }}>{p.college || `@${p.handle}`}</div>
              </div>
              <div style={{ textAlign: "right" }}><b className="amber">🔥 {p.currentStreak}</b><div className="muted" style={{ fontSize: 11 }}>{p.completed}/60 days</div></div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
