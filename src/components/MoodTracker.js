// src/components/MoodTracker.js
import React, { useEffect, useMemo, useState } from "react";
import { LS_KEYS, readLS, writeLS, todayKey } from "../utils";

export default function MoodTracker({ moods: parentMoods, setMoods: parentSetMoods }) {
  const [moodsLocal, setMoodsLocal] = useState(() => parentMoods ?? readLS(LS_KEYS.MOODS, {}));
  const moods = parentMoods ?? moodsLocal;
  const setMoods = parentSetMoods ?? setMoodsLocal;

  useEffect(() => writeLS(LS_KEYS.MOODS, moods), [moods]);

  const today = todayKey();
  const todayMood = moods[today] || null;

  const emojis = ["😄", "🙂", "😐", "😟", "😢", "😤"];
  const setMood = (m) => setMoods((prev) => ({ ...prev, [today]: m }));

  const streak = useMemo(() => {
    let s = 0;
    let d = new Date();
    for (;;) {
      const key = d.toISOString().slice(0, 10);
      if (moods[key]) { s++; d.setDate(d.getDate() - 1); } else break;
    }
    return s;
  }, [moods]);

  return (
    <div className="card">
      <div className="card-head">
        <h3>Mood Today</h3>
        <div className="muted">Tap one that matches how you feel.</div>
      </div>
      <div className="mood-row">
        {emojis.map((e) => (
          <button key={e} className={`mood ${todayMood === e ? "selected" : ""}`} onClick={() => setMood(e)}>
            {e}
          </button>
        ))}
      </div>
      <div className="muted tiny">Log In your mood here!</div>
    </div>
  );
}
