import React from "react";

export default function StatCard({ label, value, note }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
      <small>{note}</small>
    </article>
  );
}
