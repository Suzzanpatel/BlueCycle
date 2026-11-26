import React from "react";

export default function KpiCard({ title, value, note }) {
  return (
    <article className="kpi-card">
      <p>{title}</p>
      <h3>{value}</h3>
      <small>{note}</small>
    </article>
  );
}
