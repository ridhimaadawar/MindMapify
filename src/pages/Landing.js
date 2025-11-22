import React from "react";
import "./Landing.css";
import { Link } from "react-router-dom";

function Landing() {
  return (
    <div className="landing">
      {/* 🌿 Floating Emoji Background */}
      <div className="bg-floating">
        {["💭", "🌿", "⭐", "🧠", "✨", "🌸", "🌈"].map((icon, i) => (
          <span
            key={i}
            className="floating-icon"
            style={{
              left: `${Math.random() * 100}vw`,
              top: `${Math.random() * 100}vh`,
              fontSize: `${28 + Math.random() * 30}px`,
              animationDuration: `${22 + Math.random() * 12}s`,
              animationDelay: `${i * 2}s`,
            }}
          >
            {icon}
          </span>
        ))}
      </div>

      {/* 🌟 Hero Section */}
      <header className="hero">
        <div className="hero-content">
          <span className="buddy-floating">🤖</span>
          <h1>MindMapify</h1>
          <p>Organize Your Mind, One Thought at a Time.</p>
          <div className="cta-buttons">
            <Link to="/app/dashboard" className="btn-primary">
              Start Exploring
            </Link>
            <a href="#about" className="btn-secondary">
              Learn More
            </a>
          </div>
        </div>
      </header>

      {/* 💡 About Section */}
      <section id="about" className="about">
        <h2>Why MindMapify?</h2>
        <p>
          Life can get messy — your mind doesn’t have to. MindMapify combines{" "}
          <b>mood tracking, journaling, and visual mind mapping</b> in one
          beautifully minimal space to help you stay grounded and organized.
        </p>
      </section>

      {/* ✨ Features Section */}
      <section className="features">
        <h2>✨ What You Can Do</h2>
        <div className="feature-grid">
          <div className="feature-card">
            🌤️ <span>Mood Tracker</span>
            <p>Track your daily emotions and reflect on your week.</p>
          </div>
          <div className="feature-card">
            📘 <span>Journal</span>
            <p>Capture your thoughts with ease in your private digital journal.</p>
          </div>
          <div className="feature-card">
            🗺️ <span>Mind Maps</span>
            <p>Visualize your ideas and connections effortlessly.</p>
          </div>
          <div className="feature-card">
            📊 <span>Insights</span>
            <p>See patterns, progress, and understand your habits.</p>
          </div>
          <div className="feature-card">
            🔥 <span>Streaks</span>
            <p>Stay motivated with gentle, positive streaks.</p>
          </div>
        </div>
      </section>

      {/* 🤖 Buddy Section */}
      <section className="buddy-section">
        <div className="buddy-bubble">🤖</div>
        <h3>Meet your mindful buddy — Robo! 💬</h3>
        <p>
          Robo floats beside you while you journal, think, and reflect —
          reminding you to take breaks, breathe, and recharge.
        </p>
      </section>

      {/* 🌈 Footer */}
      <footer className="footer">
        <p>Ready to declutter your mind?</p>
        <div className="footer-credits">
          © {new Date().getFullYear()} MindMapify · Made with 💗
        </div>
      </footer>
    </div>
  );
}

export default Landing;
