import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "#3B82F6",
  "#F97316",
  "#14B8A6",
  "#F43F5E",
  "#8B5CF6",
  "#EAB308",
  "#10B981",
  "#EC4899",
];

const CustomTooltip = ({ active, payload }) => {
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
        <p style={{ margin: 0, color: "#aaa", fontSize: 11 }}>
          {payload[0].name}
        </p>
        <p
          style={{ margin: 0, fontWeight: 600, color: payload[0].payload.fill }}
        >
          Count: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

// FIX: center label showing total count
const CenterLabel = ({ cx, cy, total }) => (
  <>
    <text
      x={cx}
      y={cy - 6}
      textAnchor="middle"
      fill="#374151"
      fontSize={22}
      fontWeight={700}
    >
      {total}
    </text>
    <text x={cx} y={cy + 14} textAnchor="middle" fill="#9ca3af" fontSize={11}>
      total
    </text>
  </>
);

export default function DonutChartcomp({ data }) {
  if (!data || data.length === 0)
    return <p style={{ color: "#888", fontSize: 13 }}>No data available</p>;

  const top8 = data.slice(0, 8);
  const total = top8.reduce((sum, d) => sum + d.value, 0);

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={top8}
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            nameKey="label"
            animationDuration={1200}
          >
            {top8.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
            ))}
            {/* FIX: center total label */}
            <CenterLabel cx="50%" cy="45%" total={total} />
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ fontSize: 11, color: "#6b7280" }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
