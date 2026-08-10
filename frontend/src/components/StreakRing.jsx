export default function StreakRing({ percent = 0, streak = 0, size = 116 }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(percent, 100) / 100) * c;
  const cold = streak === 0;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#g)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={`${dash} ${c}`} />
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffcf4a" />
            <stop offset="100%" stopColor="#ff7a18" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 26, filter: cold ? "grayscale(1)" : "none", opacity: cold ? .6 : 1 }}>🔥</span>
        <b style={{ fontSize: 22 }}>{streak}</b>
        <span className="muted" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2 }}>
          {cold ? "no streak" : "day streak"}
        </span>
      </div>
    </div>
  );
}
