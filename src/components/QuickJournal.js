// src/components/QuickJournal.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LS_KEYS, readLS, writeLS, todayKey } from "../utils";

export default function QuickJournal() {
  const navigate = useNavigate();
  const today = todayKey();

  const [entries, setEntries] = useState(() => readLS(LS_KEYS.JOURNAL, {}));
  const [text, setText] = useState(entries[today]?.content || "");
  const [title, setTitle] = useState(entries[today]?.title || "Untitled Entry");
  const [saveHint, setSaveHint] = useState("");

  // 🌿 Autosave logic
  useEffect(() => {
    const timer = setTimeout(() => {
      const updated = {
        ...entries,
        [today]: {
          ...(entries[today] || {}),
          title,
          content: text,
          updatedAt: Date.now(),
        },
      };
      setEntries(updated);
      writeLS(LS_KEYS.JOURNAL, updated);
      setSaveHint("Saved ✓");
      setTimeout(() => setSaveHint(""), 1500);
    }, 500);

    return () => clearTimeout(timer);
  }, [text, title]); // autosave when either changes

  // 🪶 Manual Save
  const handleManualSave = () => {
    const updated = {
      ...entries,
      [today]: {
        title,
        content: text,
        updatedAt: Date.now(),
      },
    };
    setEntries(updated);
    writeLS(LS_KEYS.JOURNAL, updated);
    setSaveHint(`💾 “${title}” saved`);
    setTimeout(() => setSaveHint(""), 2000);
  };

  // Mood-aware prompts
  const moods = readLS(LS_KEYS.MOODS, {});
  const moodToday = moods[today];

  const prompts = {
    happy: [
      "What made today special?",
      "Who brought a smile to your face?",
      "How can you carry this joy into tomorrow?",
    ],
    calm: [
      "What made you feel peaceful today?",
      "Where did you find balance?",
      "What helped you slow down?",
    ],
    stressed: [
      "What felt heavy today?",
      "How can you release that tension?",
      "What would help you recharge?",
    ],
    sad: [
      "What small thing comforted you today?",
      "Who could you reach out to?",
      "What could you do to be gentle with yourself?",
    ],
    energetic: [
      "What energized you today?",
      "What do you want to build next?",
      "How can you keep your spark alive?",
    ],
    default: [
      "What's one small win today?",
      "What are you grateful for?",
      "What challenged you today?",
      "What made you smile?",
      "What could make tomorrow easier?",
    ],
  };

  const moodMap = {
    "😊": "happy",
    "😌": "calm",
    "😫": "stressed",
    "😢": "sad",
    "⚡": "energetic",
  };

  const normalizedMood = moodMap[moodToday] || moodToday || "default";

  const selectedPrompts = Array.isArray(prompts[normalizedMood])
    ? [...prompts[normalizedMood], ...prompts.default]
    : prompts.default;

  const todayPrompt =
    selectedPrompts[new Date().getDate() % selectedPrompts.length];

  return (
    <div className="card" style={{ position: "relative", overflow: "hidden" }}>
      <div className="card-head">
        <h3>🪶 Quick Journal</h3>
        <div className="muted">Prompt: <em>{todayPrompt}</em></div>
      </div>

      <input
        type="text"
        className="journal-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{
          width: "100%",
          padding: "8px 10px",
          fontWeight: "600",
          borderRadius: "10px",
          border: "1px solid var(--line)",
          background: "var(--panel-2)",
          marginBottom: "8px",
          fontSize: "14px",
        }}
      />

      <textarea
        className="journal"
        rows={5}
        placeholder="Take a deep breath and start writing..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaveHint("Saving…");
        }}
        style={{
          resize: "vertical",
          border: "1px solid var(--line)",
          borderRadius: "10px",
          background: "var(--panel-2)",
          padding: "10px 12px",
          width: "100%",
          transition: "border 0.2s, box-shadow 0.2s",
        }}
      />

      <div className="muted tiny" style={{ marginTop: "6px" }}>
        {saveHint && <span>{saveHint}</span>}
      </div>

      <div className="right" style={{ marginTop: "10px", display: "flex", gap: "8px" }}>
        <button onClick={handleManualSave}>💾 Save Entry</button>
        <button
          className="ghost"
          onClick={() => navigate("/app/journal")}
          style={{
            fontSize: "13px",
            opacity: 0.85,
          }}
        >
          ✨ Expand to Full Journal
        </button>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "-20px",
          right: "-10px",
          fontSize: "50px",
          opacity: 0.08,
          pointerEvents: "none",
        }}
      >
        💭
      </div>
    </div>
  );
}
