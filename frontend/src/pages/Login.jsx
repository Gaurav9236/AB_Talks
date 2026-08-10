import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      await api.login({ email, password });
      await refresh();
      nav("/dashboard");
    } catch (e) {
      const msg = e.response?.data?.error || e.message || "";
      if (!e.response) {
        setErr("Backend not reachable. Is `cd mern/backend && npm run dev` running? Check MONGO_URI in backend/.env.");
      } else {
        setErr(msg || "Incorrect email or password.");
      }
      console.error(e);
    } finally { setLoading(false); }
  }

  return (
    <div className="container">
      <h1 className="h1">Welcome back</h1>
      <p className="muted" style={{ marginTop: 8 }}>Log in to keep your streak alive.</p>
      <form onSubmit={submit} style={{ marginTop: 24, display: "grid", gap: 16 }}>
        <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" required /></div>
        <div><label className="label">Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required /></div>
        {err && <p className="err" style={{background:"rgba(239,68,68,.1)", padding:12, borderRadius:12, border:"1px solid rgba(239,68,68,.2)" }}>{err}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Please wait…" : "Log in"}</button>
      </form>
      <p className="muted" style={{ textAlign: "center", marginTop: 20 }}>
        New to ABTalks? <Link to="/register" className="amber">Create one</Link>
      </p>
    </div>
  );
}
