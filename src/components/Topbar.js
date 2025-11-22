// src/components/Topbar.js
import React from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Topbar({ title, streak }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const confirmLogout = window.confirm("Are you sure you want to sign out?");
    if (!confirmLogout) return;

    try {
      await supabase.auth.signOut();
      localStorage.clear(); // optional
      navigate("/login");
    } catch (err) {
      console.error("Error signing out:", err.message);
      alert("Could not log out. Try again.");
    }
  };

  return (
    <div className="topbar">
      <h2 className="title">{title}</h2>

      <div className="spacer" />

      <div className="streak-info">
        🔥 {streak?.count || 0} day{streak?.count === 1 ? "" : "s"}
      </div>

      <button className="ghost" onClick={handleLogout}>
        Sign Out
      </button>
    </div>
  );
}
