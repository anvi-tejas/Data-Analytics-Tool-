import React from "react";
import DashboardLayout from "../layout/DashboardLayout";
import { useData } from "../context/DataContext";
import "./Reports.css";

export default function Reports() {
  const { uploadedData: data, summary } = useData();

  const downloadCSV = () => {
    if (!data || data.length === 0)
      return alert("No data to export. Upload a CSV first.");
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers = Object.keys(data[0]).map(escape).join(",");
    const rows = data
      .map((row) => Object.values(row).map(escape).join(","))
      .join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    if (!data || data.length === 0)
      return alert("No data to export. Upload a CSV first.");

    // FIX: use named import + standalone autoTable(doc, opts) function
    // instead of doc.autoTable() which breaks with dynamic imports
    const { jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF("p", "mm", "a4");
    const pageW = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Analytics Pro — Dataset Report", pageW / 2, 20, {
      align: "center",
    });

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageW / 2, 27, {
      align: "center",
    });
    doc.setTextColor(0);

    // Summary table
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
        ["Columns", (summary?.columnNames ?? []).join(", ") || "-"],
      ],
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 14, right: 14 },
    });

    // Sample data table
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Sample Data (first 20 rows)", 14, doc.lastAutoTable.finalY + 12);

    const cols = Object.keys(data[0]);
    const sampleRows = data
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
          "Analytics Pro",
          pageW / 2,
          doc.internal.pageSize.getHeight() - 8,
          { align: "center" },
        );
        doc.setTextColor(0);
      },
    });

    doc.save("Report.pdf");
  };

  return (
    <DashboardLayout>
      <div className="reports-container">
        <h2 className="report-title">Dataset Report</h2>
        <p className="report-sub">
          Automatically generated summary and analytics
        </p>

        <div className="summary-box">
          <h3>Summary</h3>
          {summary ? (
            <ul>
              <li>
                <strong>Original Rows:</strong> {summary.originalRows}
              </li>
              <li>
                <strong>Cleaned Rows:</strong> {summary.rows}
              </li>
              <li>
                <strong>Removed Rows:</strong> {summary.removedRows}
              </li>
              <li>
                <strong>Total Columns:</strong> {summary.columns}
              </li>
            </ul>
          ) : (
            <p>No summary available. Upload data from the Dashboard first.</p>
          )}
        </div>

        <div className="sample-box">
          <h3>Sample Data</h3>
          {data && data.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table className="report-table">
                <thead>
                  <tr>
                    {Object.keys(data[0]).map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 5).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((v, j) => (
                        <td key={j}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No data found. Upload a CSV from the Dashboard first.</p>
          )}
        </div>

        <div className="btn-row">
          <button className="btn btn-success" onClick={downloadCSV}>
            Download CSV
          </button>
          <button className="btn btn-danger" onClick={downloadPDF}>
            Download PDF
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
