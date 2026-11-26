import React from "react";

export default function MetricCard({ title, value, unit, trend }) {
  return (
    <article className="metric-card">
      <p>{title}</p>
      <h3>
        {value}
        {unit ? <span>{unit}</span> : null}
      </h3>
      <small>{trend}</small>
    </article>
  );
}
