// src/components/FocusTimer.js
import React, { useEffect, useState } from "react";
import { LS_KEYS, readLS, writeLS } from "../utils";

export default function FocusTimer() {
  const DEFAULT = 25 * 60;
  const saved = readLS(LS_KEYS.TIMER, { seconds: DEFAULT, running: false });
  const [seconds, setSeconds] = useState(saved.seconds);
  const [running, setRunning] = useState(!!saved.running);

  useEffect(() => writeLS(LS_KEYS.TIMER, { seconds, running }), [seconds, running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => { if (seconds === 0 && running) setRunning(false); }, [seconds, running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="card">
      <div className="card-head">
        <h3>Focus Timer</h3>
        <div className="muted">Pomodoro: 25:00</div>
      </div>
      <div className="timer">{mm}:{ss}</div>
      <div className="timer-controls">
        {!running ? <button onClick={() => setRunning(true)}>Start</button> : <button onClick={() => setRunning(false)}>Pause</button>}
        <button className="ghost" onClick={() => { setRunning(false); setSeconds(DEFAULT); }}>Reset</button>
      </div>
    </div>
  );
}
