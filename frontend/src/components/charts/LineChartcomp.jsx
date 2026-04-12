import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";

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
        <p style={{ margin: 0, fontWeight: 600, color: "#6ee7b7" }}>
          Count: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function LineChartcomp({ data }) {
  if (!data || data.length === 0)
    return <p style={{ color: "#888", fontSize: 13 }}>No data available</p>;

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        {/* FIX: use AreaChart instead of LineChart for a richer look */}
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 60 }}
        >
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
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
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10B981"
            strokeWidth={3}
            fill="url(#lineGrad)"
            dot={{ r: 5, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
            activeDot={{
              r: 7,
              fill: "#10B981",
              stroke: "#fff",
              strokeWidth: 2,
            }}
            animationBegin={0}
            animationDuration={1500}
            animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
