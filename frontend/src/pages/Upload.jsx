import React from "react";
import DashboardLayout from "../layout/DashboardLayout";
import FileUpload from "../components/Data/FileUpload";
import CleaningReport from "../components/Data/CleaningReport";
import { useData } from "../context/DataContext";
import "./Upload.css";

export default function Upload() {
  const { uploadedData: data, summary, setData } = useData();

  const handleUploaded = (cleaned, summaryData) => {
    setData(cleaned, summaryData);
  };

  return (
    <DashboardLayout>
      <div className="upload-page">
        <h2 className="upload-title">Upload Your Dataset</h2>
        <p className="upload-subtitle">
          Upload CSV files to clean, process and analyze.
        </p>

        <FileUpload onData={handleUploaded} />

        {/* Cleaning Report — shows after upload */}
        {summary && <CleaningReport summary={summary} />}

        {/* Upload summary */}
        {summary && (
          <div className="upload-summary-card" style={{ marginTop: 16 }}>
            <h3>Upload Summary</h3>
            <p>
              <strong>Original Rows:</strong> {summary.originalRows}
            </p>
            <p>
              <strong>Cleaned Rows:</strong> {summary.rows}
            </p>
            <p>
              <strong>Removed Rows:</strong> {summary.removedRows}
            </p>
            <p>
              <strong>Total Columns:</strong> {summary.columns}
            </p>
            <p>
              <strong>Missing Value Strategy:</strong> {summary.strategy}
            </p>
            {summary.columnNames?.length > 0 && (
              <p>
                <strong>Columns:</strong> {summary.columnNames.join(", ")}
              </p>
            )}
          </div>
        )}

        {/* Sample preview */}
        {data && data.length > 0 && (
          <div className="upload-preview" style={{ marginTop: 16 }}>
            <h3>Sample Rows (first 5)</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="upload-table">
                <thead>
                  <tr>
                    {Object.keys(data[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 5).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((value, j) => (
                        <td key={j}>{String(value)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
