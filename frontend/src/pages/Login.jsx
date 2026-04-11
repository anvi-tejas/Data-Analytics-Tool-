import React, { useState } from "react";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginHandler = () => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(
      (u) => u.username === username && u.password === password
    );

    if (!user) {
      alert("Invalid username or password");
      return;
    }

    // ✅ SAVE LOGIN STATUS + USER
    localStorage.setItem("auth", "true");
    localStorage.setItem("user", JSON.stringify(user));

    // Redirect
    window.location.href = "/dashboard";
  };

  return (
    <div className="login-container">
      <h2>Welcome to Analytics Pro</h2>

      <input
        type="text"
        placeholder="Username"
        className="login-input"
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        className="login-input"
        onChange={(e) => setPassword(e.target.value)}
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
