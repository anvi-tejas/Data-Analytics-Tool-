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
  "#6366F1",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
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

// FIX: custom label showing percentage instead of raw number
const renderLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  if (percent < 0.05) return null; // hide tiny slices
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="#fff"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={600}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function PieChartcomp({ data }) {
  if (!data || data.length === 0)
    return <p style={{ color: "#888", fontSize: 13 }}>No data available</p>;

  const top8 = data.slice(0, 8);

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={top8}
            cx="50%"
            cy="45%"
            outerRadius={90}
            dataKey="value"
            nameKey="label"
            labelLine={false}
            label={renderLabel}
            animationBegin={100}
            animationDuration={1200}
          >
            {top8.map((_, index) => (
              <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          {/* FIX: added legend so colors are explained */}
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
