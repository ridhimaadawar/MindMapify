// src/components/Sidebar.js
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../index.css"; // make sure this is correct for styling

export default function Sidebar() {
  const location = useLocation();
  const items = [
    { id: "/app/dashboard", label: "Dashboard" },
    { id: "/app/mindm", label: "Mind Map" },
    { id: "/app/calender", label: "Calendar" },
    { id: "/app/journal", label: "Journal" },
    { id: "/app/mood", label: "Mood" },
    { id: "/app/insights", label: "Insights" },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">🤖 MindMapify</div>

      {/* Floating Buddy */}
      <div className="buddy-container">
        <div className="buddy">🤖</div>
      </div>

      <nav>
        {items.map((it) => (
          <Link
            key={it.id}
            to={it.id}
            className={`navlink ${location.pathname === it.id ? "active" : ""}`}
          >
            {it.label}
          </Link>
        ))}
      </nav>

      <div className="credits tiny">
        © {new Date().getFullYear()} MindMapify
      </div>
    </aside>
  );
}
 