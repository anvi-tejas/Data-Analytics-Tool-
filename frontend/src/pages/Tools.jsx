import React, { useEffect, useState } from "react";
import DashboardLayout from "../layout/DashboardLayout";
import {
  toNumberArray,
  mean,
  median,
  mode,
  min,
  max,
  stddev,
} from "../utils/analytics.js";
import { useData } from "../context/DataContext";
import BarChartcomp from "../components/charts/BarChartcomp";
import PieChartcomp from "../components/charts/PieChartcomp";
import "./Tools.css";

export default function Tools() {
  // FIX: read from DataContext — always fresh, no stale localStorage data
  const { uploadedData: data, summary } = useData();
  const [columns, setColumns] = useState([]);
  const [selectedCol, setSelectedCol] = useState("");
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (data && data.length) {
      const cols = Object.keys(data[0]);
      setColumns(cols);
      if (!selectedCol) setSelectedCol(cols[0]);
    }
  }, [data]);

  useEffect(() => {
    if (!data || !selectedCol) return;

    // FIX: added slight defer so UI doesn't freeze on large datasets
    const timer = setTimeout(() => {
      const arr = toNumberArray(data, selectedCol);
      if (arr.length === 0) {
        setStats({ type: "text", count: data.length });
        return;
      }
      setStats({
        type: "numeric",
        mean: mean(arr),
        median: median(arr),
        mode: mode(arr),
        min: min(arr),
        max: max(arr),
        stddev: stddev(arr),
        count: arr.length,
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [data, selectedCol]);

  // FIX: sort by frequency, then slice top 12
  const chartData = React.useMemo(() => {
    if (!data || !selectedCol) return null;
    const map = {};
    data.forEach((r) => {
      const k = r[selectedCol] || "Unknown";
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([k, v]) => ({ label: k, value: v }));
  }, [data, selectedCol]);

  // FIX: correct type detection — check array length not [0] value
  const isNumeric = toNumberArray(data, selectedCol).length > 0;

  return (
    <DashboardLayout>
      <div style={{ padding: 16 }}>
        <h3>Tools — Advanced Analytics</h3>
        <p className="text-muted">
          Use uploaded dataset for quick column analytics.
        </p>

        {!data || data.length === 0 ? (
          <div className="card-box" style={{ padding: 12 }}>
            No uploaded data found. Upload a CSV from the Dashboard or Upload
            page first.
          </div>
        ) : (
          <>
            {/* Column selector + info */}
            <div
              className="card-box"
              style={{
                display: "flex",
                gap: 16,
                alignItems: "flex-start",
                flexWrap: "wrap",
              }}
            >
              <div>
                <label className="form-label">Select Column</label>
                <select
                  className="form-select"
                  value={selectedCol}
                  onChange={(e) => setSelectedCol(e.target.value)}
                >
                  {columns.map((c) => (
                    <option value={c} key={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* FIX: Column Info and row count are separate, not nested */}
              <div className="card-box" style={{ minWidth: 200 }}>
                <h5>Column Info</h5>
                <p>
                  <strong>Name:</strong> {selectedCol}
                </p>
                {/* FIX: type detection uses arr.length, not [0] value */}
                <p>
                  <strong>Type:</strong> {isNumeric ? "Numeric" : "Text"}
                </p>
                <p>
                  <strong>Unique Values:</strong>{" "}
                  {[...new Set(data.map((i) => i[selectedCol]))].length}
                </p>
              </div>

              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div className="text-muted" style={{ fontSize: 12 }}>
                  Total Rows
                </div>
                <h5>{summary?.rows ?? data.length}</h5>
              </div>
            </div>

            {/* Stats cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                gap: 12,
                marginTop: 12,
              }}
            >
              <div className="card-box">
                <div className="text-muted">Count</div>
                <h4>{stats.count ?? "-"}</h4>
              </div>

              {/* FIX: hide numeric stats for text columns */}
              {isNumeric && (
                <>
                  <div className="card-box">
                    <div className="text-muted">Mean</div>
                    <h4>
                      {typeof stats.mean === "number"
                        ? stats.mean.toFixed(3)
                        : "-"}
                    </h4>
                  </div>
                  <div className="card-box">
                    <div className="text-muted">Median</div>
                    <h4>
                      {typeof stats.median === "number"
                        ? stats.median.toFixed(3)
                        : "-"}
                    </h4>
                  </div>
                  <div className="card-box">
                    <div className="text-muted">Std Dev</div>
                    <h4>
                      {typeof stats.stddev === "number"
                        ? stats.stddev.toFixed(3)
                        : "-"}
                    </h4>
                  </div>
                  <div className="card-box">
                    <div className="text-muted">Min</div>
                    <h4>
                      {stats.min !== null && stats.min !== undefined
                        ? stats.min
                        : "-"}
                    </h4>
                  </div>
                  <div className="card-box">
                    <div className="text-muted">Max</div>
                    <h4>
                      {stats.max !== null && stats.max !== undefined
                        ? stats.max
                        : "-"}
                    </h4>
                  </div>
                  <div className="card-box">
                    <div className="text-muted">Mode</div>
                    <h4>
                      {stats.mode
                        ? `${stats.mode.value} (×${stats.mode.count})`
                        : "-"}
                    </h4>
                  </div>
                </>
              )}

              {stats.type === "text" && (
                <div className="card-box" style={{ gridColumn: "span 2" }}>
                  <div className="text-muted">Note</div>
                  <p style={{ fontSize: 13 }}>
                    This is a text column. Numeric stats are not available.
                  </p>
                </div>
              )}
            </div>

            {/* Charts — FIX: responsive grid instead of fixed 400px */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 12,
                marginTop: 16,
              }}
            >
              <div className="card-box">
                <h5>Value distribution</h5>
                <BarChartcomp data={chartData} />
              </div>
              <div className="card-box">
                <h5>Top categories (pie)</h5>
                <PieChartcomp data={chartData} />
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
