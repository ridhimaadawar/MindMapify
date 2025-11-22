import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import "./Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) setError(error.message);
    else {
      setMessage("Welcome back 🌿");
      onLogin(data.user);
    }

    setLoading(false);
  };

  const handleSignup = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) setError(error.message);
    else
      setMessage(
        "✨ Check your inbox to confirm your account. Once verified, you can log in!"
      );

    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>🌿 MindMapify</h1>
        <p className="muted">Your mindful space to organize thoughts and moods.</p>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? "⏳ Logging in..." : "Login"}
          </button>
        </form>

        <div className="or-divider">
          <span>or</span>
        </div>

        <button className="ghost" onClick={handleSignup} disabled={loading}>
          {loading ? "✨ Creating..." : "Create Account"}
        </button>

        {message && <p className="message success">{message}</p>}
        {error && <p className="message error">{error}</p>}

        <footer>
          <small className="muted">
            Built for reflection 🌸 | Your data is secure.
          </small>
        </footer>
      </div>
    </div>
  );
}
