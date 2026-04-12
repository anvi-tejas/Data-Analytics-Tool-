import React from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ZAxis,
} from "recharts";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0]?.payload;
    return (
      <div
        style={{
          background: "#1e1e2e",
          border: "1px solid #333",
          borderRadius: 8,
          padding: "8px 14px",
          color: "#fff",
          fontSize: 13,
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        }}
      >
        <p style={{ margin: 0, color: "#aaa", fontSize: 11 }}>{d?.name}</p>
        <p style={{ margin: 0, fontWeight: 600, color: "#f9a8d4" }}>
          Count: {d?.y}
        </p>
      </div>
    );
  }
  return null;
};

export default function ScatterChartcomp({ data }) {
  if (!data || data.length === 0)
    return <p style={{ color: "#888", fontSize: 13 }}>No data available</p>;

  // FIX: show all points, use index for x, value for y, name for tooltip
  const formatted = data.map((d, i) => ({
    x: i + 1,
    y: d.value,
    name: d.label,
    // FIX: bubble size proportional to value for visual interest
    z: d.value,
  }));

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis
            dataKey="x"
            type="number"
            name="rank"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
            label={{
              value: "Rank",
              position: "insideBottom",
              offset: -2,
              fontSize: 11,
              fill: "#9ca3af",
            }}
          />
          <YAxis
            dataKey="y"
            type="number"
            name="count"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          {/* FIX: ZAxis makes bubble size vary by value */}
          <ZAxis dataKey="z" range={[40, 200]} />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ strokeDasharray: "3 3" }}
          />
          <Scatter
            data={formatted}
            fill="#EC4899"
            fillOpacity={0.8}
            animationDuration={1200}
            animationBegin={200}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
