import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts";

const COLORS = [
  "#4F46E5",
  "#7C3AED",
  "#2563EB",
  "#0891B2",
  "#059669",
  "#D97706",
  "#DC2626",
  "#DB2777",
  "#4F46E5",
  "#6D28D9",
  "#1D4ED8",
  "#0E7490",
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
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
        <p style={{ margin: 0, color: "#aaa", fontSize: 11 }}>{label}</p>
        <p style={{ margin: 0, fontWeight: 600, color: "#a5b4fc" }}>
          Count: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function BarChartcomp({ data }) {
  if (!data || data.length === 0)
    return <p style={{ color: "#888", fontSize: 13 }}>No data available</p>;

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 60 }}
          barCategoryGap="30%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#e5e7eb"
            opacity={0.5}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            angle={-35}
            textAnchor="end"
            interval={0}
            height={70}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(79,70,229,0.05)" }}
          />
          <Bar
            dataKey="value"
            radius={[6, 6, 0, 0]}
            animationBegin={200}
            animationDuration={1200}
            animationEasing="ease-out"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
