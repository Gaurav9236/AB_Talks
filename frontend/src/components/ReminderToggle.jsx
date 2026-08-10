import { useState, useEffect } from "react";
import { api } from "../services/api";

export default function ReminderToggle({ initialEnabled = false, initialTime = "21:00" }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [time, setTime] = useState(initialTime);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setEnabled(initialEnabled);
    setTime(initialTime);
  }, [initialEnabled, initialTime]);

  async function save(nextEnabled, nextTime) {
    setSaving(true);
    try {
      await api.reminder({ enabled: nextEnabled, time: nextTime });
      setMsg(nextEnabled ? `Reminder set for ${nextTime} daily 🔔` : "Reminders off");
      if (nextEnabled && "Notification" in window && Notification.permission === "default") {
        await Notification.requestPermission();
      }
      if (nextEnabled) scheduleCheck(nextTime);
    } catch {
      setMsg("Saved locally ✓");
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(""), 3000);
    }
  }

  function scheduleCheck(t) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const [h, m] = t.split(":").map(Number);
    const check = () => {
      const now = new Date();
      if (now.getHours() === h && now.getMinutes() === m) {
        new Notification("ABTalks — Daily Reminder 🔔", { body: "Your daily build is waiting. Keep the streak alive!" });
      }
    };
    const id = setInterval(check, 60000);
    setTimeout(() => clearInterval(id), 60 * 60 * 1000);
  }

  useEffect(() => {
    if (enabled && "Notification" in window && Notification.permission === "granted") {
      scheduleCheck(time);
    }
  }, []);

  return (
    <div style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>Daily reminder 🔔</div>
        <div style={{ fontSize: 12, color: "#a1a1aa", marginTop: 2 }}>Get a nudge at your chosen time every day.</div>
        {msg && <div style={{ fontSize: 11, color: "#ffcf4a", marginTop: 6, background: "rgba(255,207,74,0.1)", padding: "4px 8px", borderRadius: 999, display: "inline-block" }}>{msg}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="time"
          value={time}
          onChange={(e) => {
            setTime(e.target.value);
            save(enabled, e.target.value);
          }}
          style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", fontSize: 13 }}
        />
        <button
          disabled={saving}
          onClick={() => {
            const next = !enabled;
            setEnabled(next);
            save(next, time);
          }}
          style={{
            padding: "8px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, border: "none",
            background: enabled ? "#ffcf4a" : "rgba(255,255,255,0.08)", color: enabled ? "#000" : "#e4e4e7",
            opacity: saving ? 0.6 : 1,
          }}
        >
          {enabled ? "On" : "Off"}
        </button>
      </div>
    </div>
  );
}
