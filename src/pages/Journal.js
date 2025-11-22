import React, { useEffect, useMemo, useState } from "react";
import "./Journal.css";

// ---- storage keys (match QuickJournal + Dashboard) ----
const LS_KEYS = {
  JOURNAL: "journalEntries",
  MOODS: "moods",
};

// utils
const pad = (n) => String(n).padStart(2, "0");
const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// base prompts
const BASE_PROMPTS = [
  "What’s something you’re grateful for today?",
  "What’s one small win you had?",
  "What challenged you today and what did it teach you?",
  "If tomorrow felt easier, what would be different?",
  "Describe a moment you felt fully present.",
  "What do you need more (or less) of right now?",
  "What’s one kind thing you can do for yourself tonight?",
];

// mood-aware
const MOOD_PROMPTS = {
  happy: [
    "Bottle this joy — what made today feel light?",
    "Who brought you joy today?",
  ],
  calm: [
    "What helped you feel grounded?",
    "What moments of calm do you want to repeat?",
  ],
  energetic: [
    "Where can you channel this energy next?",
    "What sparked your motivation today?",
  ],
  stressed: [
    "What’s within your control right now?",
    "How can you ease tomorrow’s stress?",
  ],
  sad: [
    "What could bring you comfort right now?",
    "What’s something kind you could tell yourself?",
  ],
};

// keyword → prompt pairs
const KEYWORD_PROMPTS = [
  {
    keys: ["study", "exam", "learn"],
    prompts: ["What did you learn today?", "What’s your next study step?"],
  },
  {
    keys: ["work", "task", "deadline"],
    prompts: ["What felt meaningful about your work?", "What’s one thing to finish tomorrow?"],
  },
  {
    keys: ["friend", "family", "call"],
    prompts: ["Who made you feel connected?", "A conversation that stayed with you?"],
  },
  {
    keys: ["tired", "sleep", "rest"],
    prompts: ["How can you rest tonight?", "What can you let go of before bed?"],
  },
  {
    keys: ["anxious", "overwhelmed"],
    prompts: ["What’s something that helps you breathe easier?", "What small comfort can you give yourself?"],
  },
];

export default function Journal() {
  const today = dateKey();

  // entries are { date: { title, content, mood?, updatedAt } }
  const [entries, setEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEYS.JOURNAL)) || {};
    } catch {
      return {};
    }
  });

  const moods = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEYS.MOODS)) || {};
    } catch {
      return {};
    }
  }, []);

  const [selectedDate, setSelectedDate] = useState(today);
  const [title, setTitle] = useState(entries[selectedDate]?.title || "Untitled Entry");
  const [text, setText] = useState(entries[selectedDate]?.content || "");
  const [saveHint, setSaveHint] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  // update editor when date changes
  useEffect(() => {
    const e = entries[selectedDate] || {};
    setTitle(e.title || "Untitled Entry");
    setText(e.content || "");
  }, [selectedDate, entries]);

  // autosave every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      const updated = {
        ...entries,
        [selectedDate]: {
          ...(entries[selectedDate] || {}),
          title,
          content: text,
          mood: entries[selectedDate]?.mood ?? moods[selectedDate] ?? null,
          updatedAt: Date.now(),
        },
      };
      setEntries(updated);
      localStorage.setItem(LS_KEYS.JOURNAL, JSON.stringify(updated));
      setSaveHint("Saved ✓");
      setTimeout(() => setSaveHint(""), 1500);
    }, 600);
    return () => clearTimeout(timer);
  }, [title, text, selectedDate]); // eslint-disable-line

  // manual save button
  const handleManualSave = () => {
    const updated = {
      ...entries,
      [selectedDate]: {
        title,
        content: text,
        updatedAt: Date.now(),
      },
    };
    setEntries(updated);
    localStorage.setItem(LS_KEYS.JOURNAL, JSON.stringify(updated));
    setSaveHint(`💾 “${title}” saved`);
    setTimeout(() => setSaveHint(""), 2000);
  };

  // suggestion logic
  useEffect(() => {
    const todayMood = moods[selectedDate];
    const pool = [...BASE_PROMPTS];
    if (todayMood && MOOD_PROMPTS[todayMood]) {
      pool.push(...MOOD_PROMPTS[todayMood]);
    }

    const lower = (entries[selectedDate]?.content || "").toLowerCase();
    KEYWORD_PROMPTS.forEach(({ keys, prompts }) => {
      if (keys.some((k) => lower.includes(k))) pool.push(...prompts);
    });

    const unique = Array.from(new Set(pool));
    const picked = unique.sort(() => 0.5 - Math.random()).slice(0, 3);
    setSuggestions(picked);
  }, [selectedDate, entries[selectedDate]?.content, moods]); // eslint-disable-line

  const applySuggestion = (s) => {
    setText((t) => (t ? `${t}\n\n${s} ` : `${s} `));
  };

  const setTodayMood = (m) => {
    const updated = {
      ...entries,
      [selectedDate]: {
        ...(entries[selectedDate] || {}),
        content: text,
        mood: m,
        updatedAt: Date.now(),
      },
    };
    setEntries(updated);
    localStorage.setItem(LS_KEYS.JOURNAL, JSON.stringify(updated));

    const mAll = { ...(moods || {}) };
    mAll[selectedDate] = m;
    localStorage.setItem(LS_KEYS.MOODS, JSON.stringify(mAll));
  };

  const exportEntry = () => {
    const e = entries[selectedDate] || {};
    const blob = new Blob(
      [`${e.title}\n${selectedDate}\n\n${e.content || ""}`],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `MindMapify-${selectedDate}.txt`;
    a.href = url;
    a.click();
    URL.revokeObjectURL(url);
  };

  const history = useMemo(
    () =>
      Object.keys(entries).sort(
        (a, b) => (entries[b]?.updatedAt || 0) - (entries[a]?.updatedAt || 0)
      ),
    [entries]
  );

  return (
    <div className="journal-page">
      {/* floating background */}
      <div className="bg-floating">
        {["💭", "🌿", "⭐", "🧠", "✨", "🌸"].map((icon, i) => (
          <span
            key={i}
            className="floating-icon"
            style={{
              left: `${Math.random() * 100}vw`,
              top: `${Math.random() * 100}vh`,
              fontSize: `${22 + Math.random() * 22}px`,
              animationDuration: `${24 + Math.random() * 10}s`,
              animationDelay: `${i * 1.5}s`,
            }}
          >
            {icon}
          </span>
        ))}
      </div>

      <div className="journal-wrap card">
        <header className="journal-head">
          <div>
            <h2>🪶 Your Journal</h2>
            <div className="muted tiny">
              {selectedDate} · <span>{saveHint}</span>
            </div>
          </div>
          <div className="actions">
            <div className="moods">
              <button onClick={() => setTodayMood("happy")}>😊</button>
              <button onClick={() => setTodayMood("calm")}>🌿</button>
              <button onClick={() => setTodayMood("energetic")}>⚡</button>
              <button onClick={() => setTodayMood("stressed")}>😵</button>
              <button onClick={() => setTodayMood("sad")}>😔</button>
            </div>
            <button className="ghost" onClick={exportEntry}>
              Export
            </button>
          </div>
        </header>

        {/* Title input */}
        <input
          className="journal-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give this entry a title..."
        />

        {/* Suggestions */}
        <div className="suggestions">
          {suggestions.map((s, i) => (
            <button key={i} className="chip" onClick={() => applySuggestion(s)}>
              {s}
            </button>
          ))}
          <button
            className="chip ghost"
            onClick={() =>
              setSuggestions(
                [...BASE_PROMPTS].sort(() => 0.5 - Math.random()).slice(0, 3)
              )
            }
          >
            🎲 More ideas
          </button>
        </div>

        {/* Editor */}
        <textarea
          className="journal-editor"
          placeholder="Write freely. Honest over perfect. I’m listening…"
          value={text}
          onChange={(e) => {
            setSaveHint("Saving…");
            setText(e.target.value);
          }}
        />

        <div className="right" style={{ marginTop: "10px" }}>
          <button onClick={handleManualSave}>💾 Save Entry</button>
        </div>
      </div>

      {/* History */}
      <aside className="journal-history card">
        <h3>📜 Past Entries</h3>
        <ul>
          {history.length ? (
            history.map((d) => (
              <li
                key={d}
                className={`hist-item ${d === selectedDate ? "active" : ""}`}
                onClick={() => setSelectedDate(d)}
              >
                <span>{entries[d]?.title || "Untitled Entry"}</span>
                <small className="muted">
                  {entries[d]?.mood ? `· ${entries[d].mood}` : ""} · {d}
                </small>
              </li>
            ))
          ) : (
            <li className="muted tiny">No entries yet — start with today ✨</li>
          )}
        </ul>
      </aside>
    </div>
  );
}
