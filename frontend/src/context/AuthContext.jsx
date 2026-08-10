// context/AuthContext.jsx — FREE MODE: mocked user Day 1 start
import { createContext, useState } from "react";

const MOCK_USER = {
  _id: "mock",
  name: "Ananya Sharma",
  handle: "ananya.builds",
  email: "ananya@demo.dev",
  college: "VIT Vellore",
  bio: "Building daily 🚀",
  trackId: "webdev",
  trackIds: ["webdev", "dsa"],
  activeTrackId: "webdev",
  track: { id: "webdev", name: "Web Development", emoji: "🌐", color: "#f59e0b" },
  tracks: [
    { id: "webdev", name: "Web Development", emoji: "🌐", color: "#f59e0b" },
    { id: "dsa", name: "DSA", emoji: "🧩", color: "#d946ef" },
  ],
  githubUrl: "https://github.com/ananya.builds",
  linkedinUrl: "https://linkedin.com/in/ananya-builds",
  avatarUrl: "",
  startedAt: new Date(),
  currentDay: 1,
  completed: 0,
  currentStreak: 0,
  longestStreak: 0,
  percent: 0,
  ratingAvg: 4.6,
  ratingCount: 23,
  reminderEnabled: false,
  reminderTime: "21:00",
  missedDays: [],
  missedCount: 0,
};

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(MOCK_USER);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setUser(MOCK_USER);
  };

  const logout = async () => {
    setUser(MOCK_USER);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refresh, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
