import React, { useState } from "react";

export default function CleaningReport({ summary }) {
  const [tab, setTab] = useState("missing");

  if (!summary) return null;

  const { missingReport, columnTypes, outlierReport, columnNames } = summary;
  const hasMissing =
    missingReport && Object.values(missingReport).some((r) => r.missing > 0);
  const hasOutliers = outlierReport && Object.keys(outlierReport).length > 0;

  const tabStyle = (t) => ({
    padding: "6px 14px",
    fontSize: 13,
    border: "0.5px solid #e5e7eb",
    borderRadius: 6,
    cursor: "pointer",
    background: tab === t ? "#4F46E5" : "transparent",
    color: tab === t ? "#fff" : "#6b7280",
    fontWeight: tab === t ? 500 : 400,
  });

  const typeColor = (type) => {
    switch (type) {
      case "numeric":
        return { bg: "#EEF2FF", color: "#4338CA" };
      case "text":
        return { bg: "#F0FDF4", color: "#15803D" };
      case "boolean":
        return { bg: "#FFF7ED", color: "#C2410C" };
      case "date":
        return { bg: "#EFF6FF", color: "#1D4ED8" };
      default:
        return { bg: "#F9FAFB", color: "#6B7280" };
    }
  };

  return (
    <div className="card-box" style={{ marginTop: 16 }}>
      <h5 style={{ marginBottom: 12 }}>🔍 Cleaning Report</h5>

      {/* Tabs */}
      <div
        style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}
      >
        <button style={tabStyle("missing")} onClick={() => setTab("missing")}>
          Missing Values {hasMissing ? "⚠️" : "✅"}
        </button>
        <button style={tabStyle("types")} onClick={() => setTab("types")}>
          Column Types
        </button>
        <button style={tabStyle("outliers")} onClick={() => setTab("outliers")}>
          Outliers {hasOutliers ? "⚠️" : "✅"}
        </button>
      </div>

      {/* Missing Values Tab */}
      {tab === "missing" && (
        <div>
          {!hasMissing ? (
            <p style={{ color: "#15803D", fontSize: 13 }}>
              ✅ No missing values found in any column.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  fontSize: 13,
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr style={{ background: "#F9FAFB" }}>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "left",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      Column
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "right",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      Missing
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "right",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      Total
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "right",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      %
                    </th>
                    <th
                      style={{
                        padding: "8px 12px",
                        textAlign: "left",
                        borderBottom: "1px solid #e5e7eb",
                      }}
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(missingReport).map(([col, info]) => (
                    <tr key={col} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "7px 12px", fontWeight: 500 }}>
                        {col}
                      </td>
                      <td
                        style={{
                          padding: "7px 12px",
                          textAlign: "right",
                          color: info.missing > 0 ? "#DC2626" : "#15803D",
                        }}
                      >
                        {info.missing}
                      </td>
                      <td
                        style={{
                          padding: "7px 12px",
                          textAlign: "right",
                          color: "#6b7280",
                        }}
                      >
                        {info.total}
                      </td>
                      <td
                        style={{
                          padding: "7px 12px",
                          textAlign: "right",
                          color: info.percent > 10 ? "#DC2626" : "#6b7280",
                        }}
                      >
                        {info.percent}%
                      </td>
                      <td style={{ padding: "7px 12px" }}>
                        {info.missing === 0 ? (
                          <span style={{ color: "#15803D", fontSize: 12 }}>
                            ✅ Complete
                          </span>
                        ) : info.percent > 20 ? (
                          <span style={{ color: "#DC2626", fontSize: 12 }}>
                            🔴 High missing
                          </span>
                        ) : (
                          <span style={{ color: "#D97706", fontSize: 12 }}>
                            🟡 Some missing
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Column Types Tab */}
      {tab === "types" && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {columnNames?.map((col) => {
            const type = columnTypes?.[col] || "unknown";
            const { bg, color } = typeColor(type);
            return (
              <div
                key={col}
                style={{
                  background: bg,
                  color,
                  borderRadius: 6,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 500,
                  border: `1px solid ${color}22`,
                }}
              >
                <span style={{ fontWeight: 700 }}>{col}</span>
                <span style={{ marginLeft: 6, opacity: 0.7 }}>{type}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Outliers Tab */}
      {tab === "outliers" && (
        <div>
          {!hasOutliers ? (
            <p style={{ color: "#15803D", fontSize: 13 }}>
              ✅ No outliers detected (Z-score threshold: 3σ).
            </p>
          ) : (
            Object.entries(outlierReport).map(([col, info]) => (
              <div key={col} style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6 }}>
                  {col}
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: 12,
                      color: "#DC2626",
                      background: "#FEE2E2",
                      padding: "2px 8px",
                      borderRadius: 4,
                    }}
                  >
                    {info.count} outlier{info.count > 1 ? "s" : ""}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {info.outliers.map((o, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: 12,
                        background: "#FFF7ED",
                        color: "#C2410C",
                        border: "1px solid #FED7AA",
                        borderRadius: 4,
                        padding: "3px 8px",
                      }}
                    >
                      Row {o.rowIndex + 1}: <strong>{o.value}</strong> (z=
                      {o.zScore})
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
