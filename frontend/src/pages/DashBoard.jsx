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
import { useData } from "../context/DataContext";
import "./Dashboard.css";
import { motion } from "framer-motion";

const Dashboard = () => {
  const { uploadedData, summary, setData } = useData();
  const [chartData, setChartData] = useState(null);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark",
  );

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (uploadedData && uploadedData.length > 0) {
      const col = Object.keys(uploadedData[0])[0];
      const map = {};
      uploadedData.forEach((row) => {
        const key = row[col] || "Unknown";
        map[key] = (map[key] || 0) + 1;
      });
      const formatted = Object.entries(map)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([k, v]) => ({ label: k, value: v }));
      setChartData(formatted);
    }
  }, [uploadedData]);

  const handleUpload = (cleaned, summaryData) => {
    setData(cleaned, summaryData);
  };

  // FIX: proper CSV download — values wrapped in quotes to handle commas in cells
  const downloadCSV = (data) => {
    if (!data || data.length === 0) return alert("No data available");
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = Object.keys(data[0]).map(escape).join(",");
    const rows = data
      .map((row) => Object.values(row).map(escape).join(","))
      .join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // FIX: use named import + standalone autoTable(doc, opts)
  // instead of doc.autoTable() which breaks with dynamic imports
  const generatePDF = async () => {
    if (!uploadedData || uploadedData.length === 0) {
      return alert("No data to export. Upload a CSV first.");
    }

    const { jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF("p", "mm", "a4");
    const pageW = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Analytics Pro — Dashboard Report", pageW / 2, 20, {
      align: "center",
    });

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageW / 2, 27, {
      align: "center",
    });
    doc.setTextColor(0);

    // Summary section
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Summary", 14, 38);

    autoTable(doc, {
      startY: 42,
      head: [["Metric", "Value"]],
      body: [
        ["Original Rows", summary?.originalRows ?? "-"],
        ["Cleaned Rows", summary?.rows ?? "-"],
        ["Removed Rows", summary?.removedRows ?? "-"],
        ["Total Columns", summary?.columns ?? "-"],
        ["Column Names", (summary?.columnNames ?? []).join(", ") || "-"],
      ],
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 14, right: 14 },
    });

    // Sample data section
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Sample Data (first 20 rows)", 14, doc.lastAutoTable.finalY + 12);

    const cols = Object.keys(uploadedData[0]);
    const sampleRows = uploadedData
      .slice(0, 20)
      .map((row) => cols.map((c) => String(row[c] ?? "")));

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 16,
      head: [cols],
      body: sampleRows,
      theme: "grid",
      headStyles: { fillColor: [79, 70, 229], fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
      didDrawPage: () => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          "Analytics Pro Dashboard",
          pageW / 2,
          doc.internal.pageSize.getHeight() - 8,
          { align: "center" },
        );
        doc.setTextColor(0);
      },
    });

    doc.save("analytics-report.pdf");
  };

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem("theme", newValue ? "dark" : "light");
  };

  const logout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <DashboardLayout>
      <motion.div
        className="dashboard-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h2 className="title">Dashboard</h2>
            <p className="subtitle">
              Overview of your data analysis activities
            </p>
          </div>
          <div className="dashboard-controls">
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
            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </div>

        {/* Upload */}
        <div className="upload-section">
          <FileUpload onData={handleUpload} />
        </div>

        {/* Summary Cards — now 4 distinct meaningful values */}
        <div className="card-grid">
          <SummaryCard
            title="Original Rows"
            value={summary?.originalRows ?? 0}
          />
          <SummaryCard title="Cleaned Rows" value={summary?.rows ?? 0} />
          <SummaryCard title="Removed Rows" value={summary?.removedRows ?? 0} />
          <SummaryCard title="Columns" value={summary?.columns ?? 0} />
        </div>

        {/* Charts row 1 */}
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

        {/* Charts row 2 */}
        <div className="chart-grid">
          <div className="chart-box">
            <h3>Category Distribution</h3>
            <PieChartcomp data={chartData} />
          </div>
          <div className="chart-box">
            <h3>Donut Overview</h3>
            <DonutChartcomp data={chartData} />
          </div>
          <div className="chart-box">
            <h3>Scatter Plot</h3>
            <ScatterChartcomp data={chartData} />
          </div>
        </div>

        {/* Data Table */}
        <div className="table-section">
          <h3>Uploaded Data Table</h3>
          <DataTable data={uploadedData} />
        </div>

        {/* Download buttons */}
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button
            className="btn btn-success"
            onClick={() => downloadCSV(uploadedData)}
          >
            Download CSV Report
          </button>
          <button className="btn btn-danger" onClick={generatePDF}>
            Download PDF Report
          </button>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Dashboard;
