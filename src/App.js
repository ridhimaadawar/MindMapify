// src/App.js
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// components
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

// pages
import Dashboard from "./pages/Dashboard";
import Calender from "./pages/Calender";
import Insights from "./pages/Insights";
import Journal from "./pages/Journal";
import Mindm from "./pages/Mindm";
import Mood from "./pages/Mood";
import Landing from "./pages/Landing";
import Login from "./pages/Login"; // 👈 Login Page

// supabase
import { supabase } from "./supabaseClient";

import "./index.css";

function App() {
  // ---- App state ----
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [moods, setMoods] = useState(() => {
    const saved = localStorage.getItem("moods");
    return saved ? JSON.parse(saved) : {};
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem("streak");
    return saved ? JSON.parse(saved) : { count: 0, last: null };
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---- Persist local data ----
  useEffect(() => localStorage.setItem("tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("moods", JSON.stringify(moods)), [moods]);

  // ---- Daily streak tracking ----
  useEffect(() => {
    const today = new Date().toDateString();
    if (streak.last !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();
      const newCount = streak.last === yesterdayStr ? streak.count + 1 : 1;
      const updatedStreak = { count: newCount, last: today };
      setStreak(updatedStreak);
      localStorage.setItem("streak", JSON.stringify(updatedStreak));
    }
  }, []); // run once

  // ---- Supabase Auth ----
  useEffect(() => {
    const initAuth = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user || null);
      setLoading(false);
    };
    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ---- Floating background ----
  const FloatingBackground = () => (
    <div className="bg-floating">
      {["💭", "🌿", "⭐", "🧠", "✨", "🌸"].map((icon, i) => (
        <span
          key={i}
          className="floating-icon"
          style={{
            left: `${Math.random() * 100}vw`,
            top: `${Math.random() * 100}vh`,
            fontSize: `${24 + Math.random() * 28}px`,
            animationDuration: `${18 + Math.random() * 12}s`,
            animationDelay: `${i * 2}s`,
          }}
        >
          {icon}
        </span>
      ))}
    </div>
  );

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h2>🌸 Loading MindMapify...</h2>
        </div>
      </div>
    );
  }

  // ---- Render ----
  return (
    <Router>
      <FloatingBackground />
      <Routes>
        {!user ? (
          <>
            {/* Login page for unauthenticated users */}
            <Route path="/login" element={<Login onLogin={setUser} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            {/* Landing page for logged-in users */}
            <Route path="/launch" element={<Landing />} />
            <Route path="/" element={<Navigate to="/launch" replace />} />

            {/* Main app layout */}
            <Route
              path="/app/*"
              element={
                <div className="app">
                  <Sidebar />
                  <main className="main">
                    <Topbar title="MindMapify" streak={streak} />
                    <Routes>
                      <Route
                        path="dashboard"
                        element={
                          <Dashboard
                            tasks={tasks}
                            setTasks={setTasks}
                            moods={moods}
                            setMoods={setMoods}
                          />
                        }
                      />
                      <Route path="calender" element={<Calender />} />
                      <Route path="insights" element={<Insights />} />
                      <Route path="journal" element={<Journal />} />
                      <Route path="mindm" element={<Mindm />} />
                      <Route path="mood" element={<Mood />} />
                      {/* fallback */}
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </main>
                </div>
              }
            />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;
