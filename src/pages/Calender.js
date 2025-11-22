import React, { useState, useEffect } from "react";
import "./Calender.css";

function Calender() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem("calendarEvents");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // 🆕 currently editing event
  const [newEvent, setNewEvent] = useState({ title: "", doodle: "", reminder: "" });

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const pad = (n) => String(n).padStart(2, "0");
  const dateKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  // --- Add or Update event/task ---
  const handleSaveEvent = () => {
    if (!newEvent.title.trim()) return;
    const key = dateKey(year, month, selectedDay);
    const updated = { ...events };

    if (editingEvent) {
      // 📝 Update existing event
      updated[key] = updated[key].map((ev) =>
        ev.id === editingEvent.id ? { ...editingEvent, ...newEvent } : ev
      );
    } else {
      // ➕ Add new event
      const newTask = {
        ...newEvent,
        id: Date.now(),
        done: false,
        triggered: false,
      };
      updated[key] = [...(updated[key] || []), newTask];
    }

    setEvents(updated);
    localStorage.setItem("calendarEvents", JSON.stringify(updated));

    setNewEvent({ title: "", doodle: "", reminder: "" });
    setEditingEvent(null);
    setShowModal(false);
  };

  // --- Toggle Done ---
  const toggleDone = (key, id) => {
    const updated = { ...events };
    updated[key] = updated[key].map((ev) =>
      ev.id === id ? { ...ev, done: !ev.done } : ev
    );
    setEvents(updated);
    localStorage.setItem("calendarEvents", JSON.stringify(updated));
  };

  // --- Delete Event ---
  const deleteEvent = (key, id) => {
    const updated = { ...events };
    updated[key] = updated[key].filter((ev) => ev.id !== id);
    if (updated[key].length === 0) delete updated[key];
    setEvents(updated);
    localStorage.setItem("calendarEvents", JSON.stringify(updated));
  };

  // --- Edit Event ---
  const editEvent = (event) => {
    setEditingEvent(event);
    setNewEvent({
      title: event.title,
      doodle: event.doodle || "",
      reminder: event.reminder || "",
    });
    setShowModal(true);
  };

  // --- Reminder Notifications ---
  useEffect(() => {
    if (Notification.permission === "default") Notification.requestPermission();
    const checkReminders = () => {
      const now = new Date().getTime();
      let updated = { ...events };
      let changed = false;

      Object.keys(updated).forEach((date) => {
        updated[date] = updated[date].map((ev) => {
          if (ev.reminder && !ev.triggered && new Date(ev.reminder).getTime() <= now) {
            if (Notification.permission === "granted") {
              new Notification("🧠 MindMapify Reminder", {
                body: `${ev.title} — ${new Date(date).toDateString()}`,
              });
            }
            changed = true;
            return { ...ev, triggered: true };
          }
          return ev;
        });
      });

      if (changed) {
        setEvents(updated);
        localStorage.setItem("calendarEvents", JSON.stringify(updated));
      }
    };

    const interval = setInterval(checkReminders, 10000);
    checkReminders();
    return () => clearInterval(interval);
  }, [events]);

  // --- Calendar Grid ---
  const dates = [];
  for (let i = 0; i < firstDay; i++) dates.push(null);
  for (let i = 1; i <= daysInMonth; i++) dates.push(i);

  const key = dateKey(year, month, selectedDay);
  const dayEvents = events[key] || [];

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>◀</button>
        <h2>{months[month]} {year}</h2>
        <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>▶</button>
      </div>

      <button onClick={() => { setCurrentDate(today); setSelectedDay(today.getDate()); }}>
        Today
      </button>

      <div className="calendar-grid">
        {days.map((d) => <div key={d} className="day-label">{d}</div>)}
        {dates.map((d, i) => {
          if (!d) return <div key={i} className="empty" />;
          const key = dateKey(year, month, d);
          const hasEvent = events[key] && events[key].length > 0;
          return (
            <div
              key={i}
              className={`day ${hasEvent ? "has-event" : ""}`}
              onClick={() => setSelectedDay(d)}
            >
              <div className="day-number">{d}</div>
              {hasEvent && (
                <div className="task-count">{events[key].length}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* 🧾 To-Do List */}
      {selectedDay && (
        <div className="todo-panel">
          <h3>Tasks for {months[month]} {selectedDay}</h3>
          {dayEvents.length ? (
            <ul className="tasks">
              {dayEvents.map((ev) => (
                <li key={ev.id} className={`task ${ev.done ? "done" : ""}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={ev.done}
                      onChange={() => toggleDone(key, ev.id)}
                    />
                    {ev.title}
                  </label>
                  <div className="actions">
                    <button onClick={() => editEvent(ev)}>✏️</button>
                    <button onClick={() => deleteEvent(key, ev.id)}>🗑️</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No tasks yet. Click + to add one!</p>
          )}
        </div>
      )}

      {/* ➕ Add/Edit Modal */}
      {showModal && (
        <div className="event-modal">
          <div className="modal-content">
            <h3>
              {editingEvent
                ? `Edit Task (${months[month]} ${selectedDay})`
                : `Add Task for ${months[month]} ${selectedDay}`}
            </h3>
            <input
              type="text"
              placeholder="Task title..."
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            />
            <textarea
              placeholder="Notes or doodle ✏️"
              value={newEvent.doodle}
              onChange={(e) => setNewEvent({ ...newEvent, doodle: e.target.value })}
            />
            <label>Reminder:</label>
            <input
              type="datetime-local"
              value={newEvent.reminder}
              onChange={(e) => setNewEvent({ ...newEvent, reminder: e.target.value })}
            />
            <div className="modal-buttons">
              <button onClick={handleSaveEvent}>
                {editingEvent ? "Update" : "Save"}
              </button>
              <button className="ghost" onClick={() => { setShowModal(false); setEditingEvent(null); }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Add Button */}
      <button className="add-btn" onClick={() => { setEditingEvent(null); setShowModal(true); }}>
        ＋
      </button>
    </div>
  );
}

export default Calender;
