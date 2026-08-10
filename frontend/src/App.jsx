import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import DayPage from "./pages/DayPage";
import Community from "./pages/Community";
import Profile from "./pages/Profile";
import ProfileEdit from "./pages/ProfileEdit";
import Challenge from "./pages/Challenge";
import Leaderboard from "./pages/Leaderboard";
import Resume from "./pages/Resume";
import Performance from "./pages/Performance";
import Planner from "./pages/Planner";

// FREE MODE: no ProtectedRoute needed — all pages public
const wrap = (el) => <MainLayout>{el}</MainLayout>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* kept for backward compat but not needed */}
      <Route path="/login" element={<Navigate to="/dashboard" replace />} />
      <Route path="/register" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={wrap(<Dashboard />)} />
      <Route path="/day/:day" element={wrap(<DayPage />)} />
      <Route path="/challenge" element={wrap(<Challenge />)} />
      <Route path="/challenge/:day" element={wrap(<Challenge />)} />
      <Route path="/dsa" element={<Navigate to="/challenge" replace />} />
      <Route path="/dsa/:day" element={<Navigate to="/challenge" replace />} />
      <Route path="/planner" element={wrap(<Planner />)} />
      <Route path="/leaderboard" element={wrap(<Leaderboard />)} />
      <Route path="/community" element={wrap(<Community />)} />
      <Route path="/resume" element={wrap(<Resume />)} />
      <Route path="/performance" element={wrap(<Performance />)} />
      <Route path="/profile" element={wrap(<Profile />)} />
      <Route path="/profile/edit" element={wrap(<ProfileEdit />)} />
      <Route path="/u/:handle" element={wrap(<Profile />)} />
    </Routes>
  );
}
