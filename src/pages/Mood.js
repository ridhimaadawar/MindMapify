import React, { useState, useEffect } from "react";
import "./Mood.css";

const MOODS = ["😡", "😐", "😢", "😊", "😍"];
const MOOD_NAMES = ["angry", "neutral", "sad", "happy", "excited"];
const MOOD_COLORS = ["#e74c3c", "#f1c40f", "#5dade2", "#58d68d", "#af7ac5"];
const MOOD_PROMPTS = {
  angry: "What’s behind your frustration today?",
  neutral: "What would make today a little brighter?",
  sad: "What’s something small you can do to comfort yourself?",
  happy: "What made you smile today?",
  excited: "What are you most looking forward to?",
};
const MOOD_ADVICE = {
  happy: "Keep that glow — share a little kindness 🌸",
  neutral: "You’re calm and balanced — maybe try something new!",
  sad: "It’s okay to pause 🌧️, feelings are visitors, not forever.",
  angry: "Take a deep breath — release, don’t resist 🫶",
  excited: "Ride that wave of joy and create something amazing ⚡",
};

export default function Mood() {
  const today = new Date().toISOString().slice(0, 10);
  const [moods, setMoods] = useState(() => JSON.parse(localStorage.getItem("moods")) || {});
  const [reasons, setReasons] = useState(() => JSON.parse(localStorage.getItem("moodReasons")) || {});
  const [savedEntries, setSavedEntries] = useState(() => JSON.parse(localStorage.getItem("savedReflections")) || {});

  const [selectedMood, setSelectedMood] = useState(moods[today] || "");
  const [reasonText, setReasonText] = useState(reasons[today] || "");
  const [entryName, setEntryName] = useState("");
  const [showNameBox, setShowNameBox] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Save moods
  useEffect(() => localStorage.setItem("moods", JSON.stringify(moods)), [moods]);

  // Save reasons
  useEffect(() => localStorage.setItem("moodReasons", JSON.stringify(reasons)), [reasons]);

  // Save reflections manually
  useEffect(() => localStorage.setItem("savedReflections", JSON.stringify(savedEntries)), [savedEntries]);

  const saveMood = (mood) => {
    const updated = { ...moods, [today]: mood };
    setMoods(updated);
    setSelectedMood(mood);
  };

  const saveReason = (text) => {
    const updated = { ...reasons, [today]: text };
    setReasons(updated);
    setReasonText(text);
  };

  const handleManualSave = () => {
    if (!entryName.trim()) {
      setSaveMsg("Please give your reflection a name 🌿");
      return;
    }

    const updated = {
      ...savedEntries,
      [entryName.trim()] : {
        date: today,
        mood: selectedMood,
        text: reasonText,
      },
    };
    setSavedEntries(updated);
    setEntryName("");
    setShowNameBox(false);
    setSaveMsg(`Saved as "${entryName.trim()}" ✨`);
    setTimeout(() => setSaveMsg(""), 2500);
  };

  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      days.push({ date: dateStr, mood: moods[dateStr] || null });
    }
    return days;
  };

  const weekly = getLast7Days();
  const reflection = selectedMood ? MOOD_PROMPTS[selectedMood] : "How are you feeling right now?";
  const bgTint =
    selectedMood && MOOD_COLORS[MOOD_NAMES.indexOf(selectedMood)]
      ? MOOD_COLORS[MOOD_NAMES.indexOf(selectedMood)] + "15"
      : "transparent";

  return (
    <div className="mood-page" style={{ background: bgTint }}>
      {/* Floating background emojis */}
      <div className="bg-floating">
        {["💭", "🌿", "⭐", "🧠", "✨", "🌸"].map((emoji, i) => (
          <span
            key={i}
            className="floating-icon"
            style={{
              left: `${Math.random() * 100}vw`,
              top: `${Math.random() * 100}vh`,
              fontSize: `${20 + Math.random() * 25}px`,
              animationDuration: `${25 + Math.random() * 10}s`,
              animationDelay: `${i * 2}s`,
            }}
          >
            {emoji}
          </span>
        ))}
      </div>

      <div className="mood-container card">
        <h2 className="mood-title">How are you feeling today?</h2>

        {/* Mood buttons */}
        <div className="mood-selector">
          {MOODS.map((emoji, i) => (
            <button
              key={i}
              className={`mood-btn ${selectedMood === MOOD_NAMES[i] ? "selected" : ""}`}
              style={{
                borderColor: selectedMood === MOOD_NAMES[i] ? MOOD_COLORS[i] : "transparent",
                backgroundColor:
                  selectedMood === MOOD_NAMES[i] ? MOOD_COLORS[i] + "22" : "white",
              }}
              onClick={() => saveMood(MOOD_NAMES[i])}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Advice box */}
        {selectedMood && (
          <div
            className="mood-advice"
            style={{
              background: MOOD_COLORS[MOOD_NAMES.indexOf(selectedMood)] + "22",
              borderLeft: `5px solid ${MOOD_COLORS[MOOD_NAMES.indexOf(selectedMood)]}`,
            }}
          >
            <p>{MOOD_ADVICE[selectedMood]}</p>
          </div>
        )}

        {/* Reflection area */}
        <div className="mood-prompt">
          <p className="muted">{reflection}</p>
          <textarea
            placeholder="Write your thoughts here..."
            value={reasonText}
            onChange={(e) => {
              const val = e.target.value;
              setReasonText(val);
              saveReason(val); // autosave
            }}
          />
        </div>

        {/* Manual save button + name input */}
        <div className="save-reflection">
          {!showNameBox ? (
            <button className="save-btn" onClick={() => setShowNameBox(true)}>
              💾 Save Reflection
            </button>
          ) : (
            <div className="save-box">
              <input
                type="text"
                placeholder="Name this reflection..."
                value={entryName}
                onChange={(e) => setEntryName(e.target.value)}
              />
              <button className="confirm-btn" onClick={handleManualSave}>
                Save
              </button>
              <button className="cancel-btn" onClick={() => setShowNameBox(false)}>
                ✕
              </button>
            </div>
          )}
          {saveMsg && <p className="save-msg">{saveMsg}</p>}
        </div>

        {/* Weekly summary */}
        <h3 className="week-title">Your Mood This Week</h3>
        <div className="mood-week">
          {weekly.map((day, index) => {
            const moodIndex = MOOD_NAMES.indexOf(day.mood);
            const emoji = day.mood ? MOODS[moodIndex] : "❔";
            const color = day.mood ? MOOD_COLORS[moodIndex] : "#dcdcdc";

            return (
              <div className="week-day" key={index}>
                <div
                  className="week-bar"
                  style={{
                    background: `linear-gradient(to top, ${color}, ${color}88)`,
                    height: day.mood ? `${(moodIndex + 1) * 18 + 20}px` : "20px",
                  }}
                >
                  <span className="week-emoji">{emoji}</span>
                </div>
                <small className="week-label">
                  {new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}
                </small>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
