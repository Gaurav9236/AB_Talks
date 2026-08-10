export default function Loader({ label = "Loading…" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "64px 0" }}>
      <div className="spin" />
      <p className="muted" style={{ marginTop: 12, fontSize: 14 }}>{label}</p>
    </div>
  );
}
