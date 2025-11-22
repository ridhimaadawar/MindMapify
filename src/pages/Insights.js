import React, { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, BarChart, Bar
} from "recharts";
import "./Insights.css";

export default function Insights() {
  const [moodData, setMoodData] = useState([]);
  const [taskStats, setTaskStats] = useState({ done: 0, pending: 0 });
  const [streak, setStreak] = useState(0);
  const [advice, setAdvice] = useState("");
  const [reflection, setReflection] = useState("");
  const [username] = useState("Ridhimaa");

  useEffect(() => {
    // Load moods
    const moods = JSON.parse(localStorage.getItem("moods") || "{}");
    const moodArray = Object.entries(moods).map(([date, mood]) => ({
      date,
      mood,
      score: moodScore(mood),
    }));
    setMoodData(moodArray.slice(-14));

    // Load tasks from both Dashboard & Calendar
    const dashboardTasks = JSON.parse(localStorage.getItem("tasks") || "[]");
    const calendarEvents = JSON.parse(localStorage.getItem("calendarEvents") || "{}");

    let done = 0, pending = 0;

    // Dashboard tasks
    dashboardTasks.forEach((task) => (task.done ? done++ : pending++));

    // Calendar tasks
    Object.values(calendarEvents).forEach((day) => {
      day.forEach((t) => (t.done ? done++ : pending++));
    });

    setTaskStats({ done, pending });

    // Streak data
    const streakData = JSON.parse(localStorage.getItem("streak") || "{}");
    setStreak(streakData.count || 0);

    // Advice + Reflection
    if (moodArray.length > 0) {
      const lastMood = moodArray[moodArray.length - 1].mood;
      setAdvice(getAdvice(lastMood));
      setReflection(generateReflection(moodArray, done, pending, streakData.count));
    }
  }, []);

  const moodScore = (mood) => {
    const scale = { happy: 5, energetic: 4, calm: 3, stressed: 2, sad: 1 };
    return scale[mood] || 0;
  };

  const getAdvice = (mood) => {
    const tips = {
      happy: "Keep this positive flow — your energy uplifts others 🌞",
      calm: "You’ve found balance 🌿 — use this peace to plan your next move.",
      energetic: "Momentum is power ⚡ — direct it toward what excites you most.",
      stressed: "Remember, calm is power 💗 — step back and breathe.",
      sad: "Even clouds bring rainbows 🌈 — allow yourself rest and softness.",
    };
    return tips[mood] || "Stay aware, stay kind, and keep moving forward 💫";
  };

  const generateReflection = (moodArray, done, pending, streakCount) => {
    if (moodArray.length === 0)
      return "Let's start logging your moods to see your journey unfold 🌱.";

    const avgMood = moodArray.reduce((a, b) => a + b.score, 0) / moodArray.length;
    let tone = "";

    if (avgMood >= 4.5) tone = "joyful and fulfilled 😄";
    else if (avgMood >= 3.5) tone = "balanced and peaceful 🌿";
    else if (avgMood >= 2.5) tone = "a bit mixed — that’s okay 💫";
    else tone = "low on energy 💗, but every dip helps you grow stronger";

    const productivity =
      done + pending > 0
        ? Math.round((done / (done + pending)) * 100)
        : 0;

    const moodTrend =
      avgMood >= 3.5
        ? "Your mindset is supporting your goals beautifully."
        : "Your mood may need nurturing — small steps will lift you.";

    const streakPart =
      streakCount > 3
        ? `🔥 You’ve stayed consistent for ${streakCount} days — a strong streak!`
        : `You’re building habits — every day counts 💪`;

    return `This week felt ${tone}. ${moodTrend} You completed ${productivity}% of your tasks. ${streakPart}`;
  };

  const productivityRate =
    taskStats.done + taskStats.pending > 0
      ? Math.round(
          (taskStats.done / (taskStats.done + taskStats.pending)) * 100
        )
      : 0;

  return (
    <div className="insights-page">
      {/* HEADER */}
      <header className="insights-header">
        <h1>Hey {username} 👋</h1>
        <p>Your Mind, Reflected 🌸</p>
      </header>

      {/* REFLECTION SUMMARY */}
      <section className="insight-section reflection">
        <h2>🪞 Weekly Reflection</h2>
        <p>{reflection}</p>
      </section>

      {/* CHARTS SIDE BY SIDE */}
      <div className="charts-row">
        <section className="chart-box">
          <h2>Mood Journey</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" hide />
              <YAxis domain={[0, 5]} hide />
              <Tooltip formatter={(v) => `Mood level: ${v}`} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#f7b2bd"
                strokeWidth={3}
                dot={{ r: 5, fill: "#a5d8a5" }}
                animationDuration={1200}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="chart-box">
          <h2>Task Productivity</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[taskStats]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" hide />
              <YAxis />
              <Tooltip />
              <Bar dataKey="done" fill="#a5d8a5" name="Completed" />
              <Bar dataKey="pending" fill="#f7b2bd" name="Pending" />
            </BarChart>
          </ResponsiveContainer>
          <p className="motivation-text">
            {productivityRate
              ? `You’ve completed ${productivityRate}% of your tasks this week!`
              : "Add your first task to start tracking progress 💪"}
          </p>
        </section>
      </div>

      {/* STREAK */}
      <section className="insight-section streak">
        <h2>🔥 Focus Streak</h2>
        <div className="streak-display">
          <div className="streak-number">{streak}</div>
          <div className="streak-label">days in a row</div>
        </div>
      </section>

      {/* PERSONAL ADVICE */}
      <section className="insight-section advice">
        <h2>🧘 Personalized Advice</h2>
        <p>{advice}</p>
        <button
          className="refresh-btn"
          onClick={() =>
            setAdvice(
              getAdvice(
                ["happy", "calm", "stressed", "energetic", "sad"][
                  Math.floor(Math.random() * 5)
                ]
              )
            )
          }
        >
          🔄 New Mind Tip
        </button>
      </section>
    </div>
  );
}
