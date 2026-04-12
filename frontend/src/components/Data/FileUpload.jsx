import React, { useState } from "react";
import { useData } from "../../context/DataContext";
import axios from "axios";

export default function FileUpload({ onData }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState("mean");
  const { setData } = useData();

  const handleUpload = async () => {
    if (!file) return alert("Please choose a CSV file");

    const fd = new FormData();
    fd.append("file", file);
    fd.append("strategy", strategy);
    fd.append("outlierThreshold", "3");

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/upload", fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      const cleaned = res.data.cleanedData || [];
      const summary = res.data.summary || {};

      setData(cleaned, summary);
      try {
        localStorage.setItem("uploadedSummary", JSON.stringify(summary));
      } catch (e) {
        console.warn("localStorage summary save failed", e);
      }

      if (onData) onData(cleaned, summary);
    } catch (err) {
      if (err.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.clear();
        window.location.href = "/login";
      } else {
        alert(
          err.response?.data?.error || "Upload failed. Is the backend running?",
        );
      }
    }

    setLoading(false);
  };

  return (
    <div className="card-box">
      <h4>Upload CSV File</h4>
      <div
        className="d-flex gap-2"
        style={{ flexWrap: "wrap", alignItems: "flex-end" }}
      >
        <input
          type="file"
          accept=".csv"
          className="form-control"
          style={{ maxWidth: 300 }}
          onChange={(e) => setFile(e.target.files[0])}
        />
        <div>
          <label
            style={{
              fontSize: 12,
              color: "#6b7280",
              display: "block",
              marginBottom: 4,
            }}
          >
            Missing Value Strategy
          </label>
          <select
            className="form-select"
            style={{ fontSize: 13 }}
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
          >
            <option value="mean">Fill with Mean (numeric)</option>
            <option value="median">Fill with Median (numeric)</option>
            <option value="mode">Fill with Mode (most frequent)</option>
            <option value="drop">Drop rows with missing values</option>
            <option value="none">Keep missing values as-is</option>
          </select>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={loading}
          style={{ height: 38 }}
        >
          {loading ? "Uploading..." : "Upload & Clean"}
        </button>
      </div>
    </div>
  );
}
