// services/api.js — axios instance + helpers (updated with all new endpoints).
import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api"),
  withCredentials: true,
});

export const api = {
  // auth
  register: (b) => client.post("/auth/register", b).then((r) => r.data),
  login: (b) => client.post("/auth/login", b).then((r) => r.data),
  logout: () => client.post("/auth/logout").then((r) => r.data),
  me: () => client.get("/auth/me").then((r) => r.data),
  // profile & social
  updateProfile: (b) => client.put("/users/profile", b).then((r) => r.data),
  uploadAvatar: (avatarUrl) => client.put("/users/avatar", { avatarUrl }).then(r=>r.data),
  setActiveTrack: (trackId) => client.put("/users/active-track", { trackId }).then(r=>r.data),
  community: (params) => client.get("/users/community", {params}).then((r) => r.data),
  publicProfile: (handle) => client.get(`/users/${handle}`).then((r) => r.data),
  rate: (handle, stars) => client.post(`/users/rate/${handle}`, {stars}).then(r=>r.data),
  performance: () => client.get("/users/performance").then(r=>r.data),
  streak: () => client.get("/users/streak").then(r=>r.data),
  reminder: (b) => client.put("/users/reminder", b).then(r=>r.data),
  // days (track-aware) — GET is public, POST requires login
  getDay: (day) => client.get(`/days/${day}`).then((r) => r.data),
  submitDay: (day, b) => client.post(`/days/${day}`, b).then((r) => r.data),
  // challenge 60 (domain-aware) — public browsing
  challengeList: (track) => client.get("/challenge", { params: track ? { track } : {} }).then(r=>r.data),
  challengeGet: (day, track) => client.get(`/challenge/${day}`, { params: track ? { track } : {} }).then(r=>r.data),
  // dsa (public browsing)
  dsaList: () => client.get("/dsa").then(r=>r.data),
  dsaGet: (day) => client.get(`/dsa/${day}`).then(r=>r.data),
  dsaToggle: (day) => client.post(`/dsa/${day}`).then(r=>r.data),
  dsaRun: (day,b) => client.post(`/dsa/${day}/run`, b).then(r=>r.data),
  dsaSubmit: (day,b) => client.post(`/dsa/${day}/submit`, b).then(r=>r.data),
  challengeRun: (day,b,track) => client.post(`/dsa/${day}/run`, b, { params: track?{track}:{} }).then(r=>r.data),
  challengeSubmit: (day,b,track) => client.post(`/dsa/${day}/submit`, b, { params: track?{track}:{} }).then(r=>r.data),
  // resume
  resumeGet: () => client.get("/resume").then(r=>r.data),
  resumeUpload: (b) => client.post("/resume", b).then(r=>r.data),
  resumeAnalyze: (b) => client.post("/resume/analyze", b).then(r=>r.data),
  resumeDelete: () => client.delete("/resume").then(r=>r.data),
  // planner — custom 60-day planner
  plannerList: () => client.get("/planner").then(r=>r.data),
  plannerGet: (id) => client.get(`/planner/${id}`).then(r=>r.data),
  plannerCreate: (b) => client.post("/planner", b).then(r=>r.data),
  plannerToggle: (id, day) => client.post(`/planner/${id}/day/${day}/toggle`).then(r=>r.data),
  plannerDelete: (id) => client.delete(`/planner/${id}`).then(r=>r.data),
  // ai
  aiChat: (b) => client.post("/ai/chat", b).then(r=>r.data),
};

export default client;
