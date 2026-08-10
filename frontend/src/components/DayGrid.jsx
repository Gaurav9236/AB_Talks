import { Link } from "react-router-dom";

export default function DayGrid({ days, viewOnly = false }) {
  return (
    <div className="grid grid-10">
      {days.map((d) => {
        const clickable = !viewOnly && d.status !== "locked";
        const cell = (
          <div className={`daycell d-${d.status}`} title={`Day ${d.day} · ${d.status}`}>
            {d.status === "missed" ? "×" : d.day}
          </div>
        );
        return clickable ? (
          <Link key={d.day} to={`/day/${d.day}`}>{cell}</Link>
        ) : (
          <div key={d.day}>{cell}</div>
        );
      })}
    </div>
  );
}
