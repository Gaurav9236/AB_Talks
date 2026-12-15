import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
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

const wrap = (el) => <MainLayout>{el}</MainLayout>;
const authWrap = (el) => <MainLayout><ProtectedRoute>{el}</ProtectedRoute></MainLayout>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={wrap(<Login />)} />
      <Route path="/register" element={wrap(<Register />)} />
      <Route path="/dashboard" element={authWrap(<Dashboard />)} />
      <Route path="/day/:day" element={authWrap(<DayPage />)} />
      <Route path="/challenge" element={wrap(<Challenge />)} />
      <Route path="/challenge/:day" element={wrap(<Challenge />)} />
      <Route path="/dsa" element={wrap(<Challenge />)} />
      <Route path="/dsa/:day" element={wrap(<Challenge />)} />
      <Route path="/planner" element={authWrap(<Planner />)} />
      <Route path="/leaderboard" element={authWrap(<Leaderboard />)} />
      <Route path="/community" element={authWrap(<Community />)} />
      <Route path="/resume" element={authWrap(<Resume />)} />
      <Route path="/performance" element={authWrap(<Performance />)} />
      <Route path="/profile" element={authWrap(<Profile />)} />
      <Route path="/profile/edit" element={authWrap(<ProfileEdit />)} />
      <Route path="/u/:handle" element={authWrap(<Profile />)} />
    </Routes>
  );
}
