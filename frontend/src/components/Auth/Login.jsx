import React, { useState } from "react";
import axios from "axios";
const login = (username, password) =>
  axios.post("http://localhost:5000/api/auth/login", { username, password });
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginHandler = async () => {
    if (!username || !password) {
      setError("Please enter username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await login(username, password);
      const { token, user } = res.data;

      // Store JWT token + user info
      localStorage.setItem("token", token);
      localStorage.setItem("auth", "true");
      localStorage.setItem("user", JSON.stringify(user));

      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Try again.");
    }

    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") loginHandler();
  };

  return (
    <div className="login-container">
      <h2>Welcome to Analytics Pro</h2>

      {error && (
        <div style={{ color: "red", fontSize: 13, marginBottom: 8 }}>
          {error}
        </div>
      )}

      <input
        type="text"
        placeholder="Username"
        className="login-input"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        onKeyDown={handleKey}
      />

      <input
        type="password"
        placeholder="Password"
        className="login-input"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={handleKey}
      />

      <button
        className="btn btn-primary login-btn"
        onClick={loginHandler}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <p style={{ marginTop: "10px" }}>
        New user? <a href="/signup">Create an account</a>
      </p>
    </div>
  );
}
