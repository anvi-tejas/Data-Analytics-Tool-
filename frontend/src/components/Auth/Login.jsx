import React, { useState } from "react";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginHandler = () => {
    if (!username || !password) {
      alert("Please enter username and password.");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(
      (u) => u.username === username && u.password === password,
    );

    if (!user) {
      alert("Invalid username or password");
      return;
    }

    // FIX: store "true" as string so Protected check === "true" works
    localStorage.setItem("auth", "true");
    localStorage.setItem("user", JSON.stringify(user));
    window.location.href = "/dashboard";
  };

  const handleKey = (e) => {
    if (e.key === "Enter") loginHandler();
  };

  return (
    <div className="login-container">
      <h2>Welcome to Analytics Pro</h2>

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

      <button className="btn btn-primary login-btn" onClick={loginHandler}>
        Login
      </button>

      <p style={{ marginTop: "10px" }}>
        New user? <a href="/signup">Create an account</a>
      </p>
    </div>
  );
}
