import React from "react";

export default function MetricCard({ label, value, note }) {
  return (
    <article className="metric-card">
      <p>{label}</p>
      <h3>{value}</h3>
      <small>{note}</small>
    </article>
  );
}
