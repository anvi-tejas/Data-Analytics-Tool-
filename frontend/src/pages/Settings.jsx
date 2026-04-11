import React, { useState, useEffect } from "react";
import DashboardLayout from "../layout/DashboardLayout";
import "./Settings.css";

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [animations, setAnimations] = useState(true);

  // FIX: username displayed without the "guest-" prefix
  let userData = null;
  try {
    userData = JSON.parse(localStorage.getItem("user"));
  } catch (e) {
    userData = null;
  }
  const username = userData?.username || "guest-user";

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const savedAnim = localStorage.getItem("animations");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.body.classList.add("dark");
    }
    if (savedAnim === "off") setAnimations(false);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    document.body.classList.toggle("dark", newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  const toggleAnimations = () => {
    const newAnim = !animations;
    setAnimations(newAnim);
    localStorage.setItem("animations", newAnim ? "on" : "off");
  };

  const logout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <DashboardLayout>
      <div className="settings-container">
        <h2 className="settings-title">⚙️ Settings</h2>
        <p className="settings-sub">Manage your account and preferences</p>

        <div className="settings-card glass">
          <h3>👤 User Profile</h3>
          {/* FIX: shows actual username, not "guest-himanshu" */}
          <p>
            <strong>Username:</strong> {username}
          </p>
          <p>
            <strong>Role:</strong> Student / Developer
          </p>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>

        <div className="settings-card glass">
          <h3>🎨 Appearance</h3>
          <div className="settings-option">
            <span>Dark Mode</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={toggleDarkMode}
              />
              <span className="slider"></span>
            </label>
          </div>
          <div className="settings-option">
            <span>Animations</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={animations}
                onChange={toggleAnimations}
              />
              <span className="slider"></span>
            </label>
          </div>
        </div>

        <div className="settings-card glass">
          <h3>ℹ️ Application Info</h3>
          <p>
            <strong>Project:</strong> Analytics Pro Dashboard
          </p>
          <p>
            <strong>Version:</strong> 1.0.0
          </p>
          <p>
            <strong>Developers:</strong> Anvi, Himanshu, Mukesh
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
