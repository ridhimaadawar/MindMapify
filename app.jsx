import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

// Placeholder pages
function Dashboard() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">MindMapify</h1>
      <h2 className="mt-4 text-xl">Top 5 Tasks for Today</h2>
      <ul className="list-disc ml-6">
        <li>Task 1</li>
        <li>Task 2</li>
        <li>Task 3</li>
        <li>Task 4</li>
        <li>Task 5</li>
      </ul>
    </div>
  );
}

function MindMap() {
  return <h2 className="p-6">🧩 Mind Mapping Module (coming soon)</h2>;
}

function Tasks() {
  return <h2 className="p-6">📅 Task & Calendar Module</h2>;
}

function Journal() {
  return <h2 className="p-6">📖 Journaling & Emotion Tracking</h2>;
}

function Focus() {
  return <h2 className="p-6">⏱ Focus & Timer</h2>;
}

function Gamification() {
  return <h2 className="p-6">🏆 Gamification Module</h2>;
}

function Insights() {
  return <h2 className="p-6">📊 Insights & Suggestions</h2>;
}

function Navbar() {
  return (
    <nav style={{ padding: "1rem", background: "#4F46E5", color: "white" }}>
      <Link style={{ marginRight: "1rem" }} to="/">Dashboard</Link>
      <Link style={{ marginRight: "1rem" }} to="/mindmap">MindMap</Link>
      <Link style={{ marginRight: "1rem" }} to="/tasks">Tasks</Link>
      <Link style={{ marginRight: "1rem" }} to="/journal">Journal</Link>
      <Link style={{ marginRight: "1rem" }} to="/focus">Focus</Link>
      <Link style={{ marginRight: "1rem" }} to="/gamification">Gamification</Link>
      <Link to="/insights">Insights</Link>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/mindmap" element={<MindMap />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/focus" element={<Focus />} />
        <Route path="/gamification" element={<Gamification />} />
        <Route path="/insights" element={<Insights />} />
      </Routes>
    </Router>
  );
}

export default App;
