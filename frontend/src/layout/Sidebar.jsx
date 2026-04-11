import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MdDashboard,
  MdFileUpload,
  MdBuild,
  MdAssessment,
  MdSettings,
  MdPerson,
} from "react-icons/md";
import "./Sidebar.css";

export default function Sidebar({ isOpen }) {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? "active" : "");

  const links = [
    {
      to: "/dashboard",
      icon: <MdDashboard className="icon" />,
      label: "Dashboard",
    },
    { to: "/upload", icon: <MdFileUpload className="icon" />, label: "Upload" },
    { to: "/tools", icon: <MdBuild className="icon" />, label: "Tools" },
    {
      to: "/reports",
      icon: <MdAssessment className="icon" />,
      label: "Reports",
    },
    {
      to: "/settings",
      icon: <MdSettings className="icon" />,
      label: "Settings",
    },
    // FIX: Profile route was missing from both App.jsx and Sidebar
    { to: "/profile", icon: <MdPerson className="icon" />, label: "Profile" },
  ];

  return (
    <div className={`sidebar ${isOpen ? "open" : ""}`}>
      <h2 className="logo">Analytics Pro</h2>
      <nav className="menu">
        {links.map(({ to, icon, label }) => (
          <Link key={to} to={to} className={`menu-item ${isActive(to)}`}>
            {icon}
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
