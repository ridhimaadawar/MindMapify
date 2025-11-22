// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import TaskList from "../components/TaskList";
import FocusTimer from "../components/FocusTimer";
import MoodTracker from "../components/MoodTracker";
import QuickJournal from "../components/QuickJournal";
import "./Dashboard.css";

export default function Dashboard({ tasks, setTasks, moods, setMoods }) {
  const todayKey = new Date().toISOString().slice(0, 10);
  const moodToday = moods[todayKey] ?? null;

  const [calendarTasks, setCalendarTasks] = useState([]);

  // ✅ Merge Calendar + Dashboard Tasks
  useEffect(() => {
    const calEvents = JSON.parse(localStorage.getItem("calendarEvents") || "{}");
    const merged = Object.values(calEvents).flat(); // flatten arrays of days
    setCalendarTasks(merged);
  }, [tasks]); // reload whenever tasks change

  // ✅ Combined Task Stats
  const combinedTasks = [...tasks, ...calendarTasks];
  const tasksDone = combinedTasks.filter((t) => t.done).length;
  const totalTasks = combinedTasks.length;
  const progress = totalTasks ? Math.round((tasksDone / totalTasks) * 100) : 0;

  return (
    <>
      <section className="grid kpis">
        {/* --- Task Progress Card --- */}
        <div className="card stat glowing">
          <div className="stat-value">{tasksDone}</div>
          <div className="stat-label">Tasks Completed</div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="muted tiny">{progress}% done overall</div>
        </div>

        {/* --- Mood Card --- */}
        <div className="card stat glowing">
          <div className="stat-value">{moodToday || "—"}</div>
          <div className="stat-label">Mood Today</div>
          <div className="muted tiny">
            {moodToday
              ? "Stay mindful of your vibe 🌿"
              : "Log your mood to stay self-aware ✨"}
          </div>
        </div>

        {/* --- Productivity Streak Card --- */}
        <div className="card stat glowing">
          <div className="stat-value">
            {JSON.parse(localStorage.getItem("streak"))?.count || 0}
          </div>
          <div className="stat-label">Productivity Streak 🔥</div>
        </div>
      </section>

      {/* --- Main Sections --- */}
      <section className="grid two">
        <TaskList tasks={tasks} setTasks={setTasks} moodToday={moodToday} />
        <FocusTimer />
      </section>

      <section className="grid two">
        <MoodTracker moods={moods} setMoods={setMoods} />
        <QuickJournal />
      </section>
    </>
  );
}
