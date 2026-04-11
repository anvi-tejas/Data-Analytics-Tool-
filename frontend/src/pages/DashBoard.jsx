import React, { useState, useEffect } from "react";
import DashboardLayout from "../layout/DashboardLayout";

import SummaryCard from "../components/Data/SummaryCard";
import FileUpload from "../components/Data/FileUpload";
import DataTable from "../components/Data/DataTable";

import BarChartcomp from "../components/charts/BarChartcomp";
import LineChartcomp from "../components/charts/LineChartcomp";
import PieChartcomp from "../components/charts/PieChartcomp";
import DonutChartcomp from "../components/charts/DonutChartcomp";
import ScatterChartcomp from "../components/charts/ScatterChartcomp";


import "./Dashboard.css";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [uploadedData, setUploadedData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState(null);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  // Handle upload from FileUpload.jsx
  const handleUpload = (cleaned, summaryData) => {
    setUploadedData(cleaned);
    setSummary(summaryData);

    // Auto generate chart data (group by first column)
    if (cleaned.length > 0) {
      const col = Object.keys(cleaned[0])[0];
      const map = {};

      cleaned.forEach((row) => {
        const key = row[col] || "Unknown";
        map[key] = (map[key] || 0) + 1;
      });

      const formatted = Object.keys(map).map((k) => ({
        label: k,
        value: map[k],
      }));

      setChartData(formatted);
    }
  };

  // CSV Download
  const downloadCSV = (data) => {
    if (!data || data.length === 0) return alert("No data available");

    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) => Object.values(row).join(",")).join("\n");

    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "report.csv";
    a.click();
  };

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem("theme", newValue ? "dark" : "light");
    document.body.classList.toggle("dark", newValue);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

    // Generate PDF Report (Charts + Summary + Table)
  const generatePDF = async () => {
    const jsPDF = (await import("jspdf")).default;
    const html2canvas = (await import("html2canvas")).default;

    const pdf = new jsPDF("p", "mm", "a4");

    // Capture the dashboard content
    const dashboard = document.querySelector(".dashboard-content");

    if (!dashboard) {
      alert("Dashboard container not found!");
      return;
    }

    const canvas = await html2canvas(dashboard, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdfWidth = 210; // A4 width
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("analytics-report.pdf");
  };


  useEffect(() => {
    if (darkMode) document.body.classList.add("dark");
    else document.body.classList.remove("dark");
  }, []);

  return (
    <DashboardLayout>
      <motion.div
      className="dashboard-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header Row */}
        <div className="dashboard-header">
          <div>
            <h2 className="title">Dashboard</h2>
            <p className="subtitle">Overview of your data analysis activities</p>
          </div>

          {/* Controls */}
          <div className="dashboard-controls">
            {/* Dark Mode */}
            <div className="toggle-container">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={toggleDarkMode}
                />
                <span className="slider"></span>
              </label>
              <span className="toggle-label">Dark Mode</span>
            </div>

            {/* Logout */}
            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="upload-section">
          <FileUpload onData={handleUpload} />
        </div>

        {/* Summary Cards */}
        <div className="card-grid">
          <SummaryCard title="Total Data" value={summary?.rows || 0} />
          <SummaryCard title="Processed" value={summary?.rows || 0} />
          <SummaryCard title="Pending" value="0" />
          <SummaryCard title="Total Rows" value={summary?.rows || 0} />
        </div>

        {/* Charts Section */}
        <div className="chart-grid">
          <div className="chart-box">
            <h3>Upload Activity</h3>
            <BarChartcomp data={chartData} />
          </div>

          <div className="chart-box">
            <h3>Processing Trend</h3>
            <LineChartcomp data={chartData} />
          </div>
        </div>

        {/* Additional Charts */}
<div className="chart-grid">
  <div className="chart-box">
    <h3>Category Distribution (Pie Chart)</h3>
    <PieChartcomp data={chartData} />
  </div>

  <div className="chart-box">
    <h3>Donut Chart Overview</h3>
    <DonutChartcomp data={chartData} />
  </div>

  <div className="chart-box">
    <h3>Scatter Data Plot</h3>
    <ScatterChartcomp data={chartData} />
  </div>
</div>

        {/* Data Table Section */}
        <div className="table-section">
          <h3>Uploaded Data Table</h3>
          <DataTable data={uploadedData} />
        </div>

        {/* Download Button */}
        <button
          className="btn btn-success"
          onClick={() => downloadCSV(uploadedData)}
        >
          Download CSV Report
        </button>

        <button
  className="btn btn-danger"
  onClick={generatePDF}
>
  Download PDF Report
</button>

      </motion.div>
    </DashboardLayout>
  );
};

export default Dashboard;
