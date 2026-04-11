import React from "react";
import { Link } from "react-router-dom";
import "./Landing.css";

export default function Landing() {
  return (
    <div className="landing-container">
      <div className="landing-card">
        <h1>Analytics Pro</h1>
        <p>A simple and powerful dashboard for CSV-based data analysis.</p>

        <div className="landing-actions">
          <Link to="/login">
            <button className="landing-btn login-btn">Login</button>
          </Link>

          <Link to="/signup">
            <button className="landing-btn signup-btn">Sign Up</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
