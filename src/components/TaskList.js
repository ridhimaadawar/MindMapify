import React, { useEffect, useState } from "react";
import { LS_KEYS, readLS, writeLS } from "../utils";

export default function TaskList({ tasks: parentTasks, setTasks: parentSetTasks, moodToday }) {
  // Local state fallback
  const [tasksLocal, setTasksLocal] = useState(() =>
    parentTasks ?? readLS(LS_KEYS.TASKS, [])
  );

  const tasks = parentTasks ?? tasksLocal;
  const setTasks = parentSetTasks ?? setTasksLocal;

  const [input, setInput] = useState("");

  // 🧩 Merge Dashboard + Calendar tasks
  const [allTasks, setAllTasks] = useState([]);

  useEffect(() => {
    // Read calendar tasks
    const calData = JSON.parse(localStorage.getItem("calendarEvents") || "{}");
    const calTasks = Object.entries(calData).flatMap(([date, events]) =>
      events.map((ev) => ({
        id: ev.id,
        text: ev.title,
        date,
        done: ev.done,
        from: "calendar",
      }))
    );

    // Merge with dashboard tasks
    const merged = [
      ...tasks.map((t) => ({ ...t, from: "dashboard" })),
      ...calTasks,
    ];

    setAllTasks(merged);
  }, [tasks]);

  // Save dashboard tasks to localStorage
  useEffect(() => {
    writeLS(LS_KEYS.TASKS, tasks);
  }, [tasks]);

  // ✅ Add new Dashboard task
  const addTask = () => {
    if (!input.trim()) return;
    setTasks((ts) => [...ts, { id: Date.now(), text: input.trim(), done: false }]);
    setInput("");
  };

  // ✅ Toggle (Dashboard + Calendar)
  const toggle = (id, from) => {
    if (from === "calendar") {
      const calData = JSON.parse(localStorage.getItem("calendarEvents") || "{}");
      Object.keys(calData).forEach((date) => {
        calData[date] = calData[date].map((ev) =>
          ev.id === id ? { ...ev, done: !ev.done } : ev
        );
      });
      localStorage.setItem("calendarEvents", JSON.stringify(calData));
      setAllTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      );
    } else {
      setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    }
  };

  const doneCount = allTasks.filter((t) => t.done).length;

  return (
    <div className="card">
      <div className="card-head">
        <h3>My Tasks</h3>
        <div className="muted">
          {moodToday
            ? `Advice for your day: ${moodToday}`
            : "Plan small — progress matters most 💪"}
        </div>
      </div>

      <ul className="tasks">
        {allTasks.length > 0 ? (
          allTasks.slice(0, 5).map((t) => (
            <li key={t.id} className={`task ${t.done ? "done" : ""}`}>
              <label>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggle(t.id, t.from)}
                />
                <span>{t.text}</span>
                {t.from === "calendar" && (
                  <small style={{ marginLeft: 8, color: "var(--muted)" }}>
                    📅
                  </small>
                )}
              </label>
            </li>
          ))
        ) : (
          <p className="muted">No tasks yet — add one below!</p>
        )}
      </ul>

      <div className="task-add">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new task..."
          onKeyDown={(e) => e.key === "Enter" && addTask()}
        />
        <button onClick={addTask}>Add</button>
      </div>

      <div className="muted tiny">Completed tasks: {doneCount}</div>
    </div>
  );
}
