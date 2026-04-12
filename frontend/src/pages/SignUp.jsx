import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
const signup = (username, password) =>
  axios.post("http://localhost:5000/api/auth/signup", { username, password });
import "./Login.css";

export default function SignUp() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signupHandler = async () => {
    if (username.length < 3 || password.length < 6) {
      setError("Username must be 3+ characters and password 6+ characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await signup(username, password);
      const { token, user } = res.data;

      // Auto-login after signup
      localStorage.setItem("token", token);
      localStorage.setItem("auth", "true");
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Signup failed. Try again.");
    }

    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") signupHandler();
  };

  return (
    <div className="login-container">
      <h2>Sign Up — Create Account</h2>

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
        onClick={signupHandler}
        disabled={loading}
      >
        {loading ? "Creating account..." : "Sign Up"}
      </button>

      <p style={{ marginTop: "10px" }}>
        Already have an account? <a href="/login">Login</a>
      </p>
    </div>
  );
}
