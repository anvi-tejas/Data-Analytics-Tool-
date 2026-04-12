import React, { useState } from "react";
import { useData } from "../../context/DataContext";
import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:5000" });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function FileUpload({ onData }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setData } = useData();

  const handleUpload = async () => {
    if (!file) return alert("Please choose a CSV file");

    const fd = new FormData();
    fd.append("file", file);
    setLoading(true);

    try {
      // Uses the API instance which auto-attaches the JWT token
      const res = await API.post("/upload", fd, {
        baseURL: "http://localhost:5000",
        headers: { "Content-Type": "multipart/form-data" },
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
      <div className="d-flex gap-2">
        <input
          type="file"
          accept=".csv"
          className="form-control"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>
    </div>
  );
}
