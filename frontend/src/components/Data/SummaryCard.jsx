import React from "react";
import "./SummaryCard.css";

// FIX: was exported as SummaryCards (plural) with wrong {summary} prop
// Now correctly exported as SummaryCard with {title, value} props
export default function SummaryCard({ title, value }) {
  return (
    <div className="summary-card">
      <div className="summary-label">{title}</div>
      <div className="summary-value">{value ?? "-"}</div>
    </div>
  );
}
