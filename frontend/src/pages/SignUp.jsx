import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";  // reuse your existing CSS or create signup.css

export default function SignUp() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

 const signupHandler = () => {
  if (username.length < 3 || password.length < 6) {
    alert("Username must be 3+ characters and password 6+ characters.");
    return;
  }

  // get existing users
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // check if username already exists
  const exists = users.find((u) => u.username === username);
  if (exists) {
    alert("Username already taken!");
    return;
  }

  // add new user
  users.push({ username, password });

  // save back to localStorage
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created! Please login.");
  navigate("/login");
};


  return (
    <div className="login-container">
      <h2>Sign Up — Create Account</h2>

      <input
        type="text"
        placeholder="Username"
        className="login-input"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        className="login-input"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button className="btn btn-primary login-btn" onClick={signupHandler}>
        Sign Up
      </button>

      <p style={{ marginTop: "10px" }}>
        Already have an account? <a href="/login">Login</a>
      </p>
    </div>
  );
}
