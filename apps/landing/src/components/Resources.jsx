import React from "react";

const resources = [
  {
    title: "Latest Blog",
    description: "Designing circular systems for coastal cities and port communities.",
    type: "Blog"
  },
  {
    title: "Ocean Data Report 2026",
    description: "Evidence-based insights on collection, recovery, and prevention outcomes.",
    type: "Report"
  },
  {
    title: "Citizen Learning Hub",
    description: "Practical educational modules to reduce plastic leakage at source.",
    type: "Education"
  }
];

export default function Resources() {
  return (
    <section className="section" id="resources" aria-labelledby="resource-title">
      <div className="container">
        <p className="eyebrow">Resources</p>
        <h2 id="resource-title">Knowledge and tools for every contributor.</h2>
        <div className="resource-grid">
          {resources.map((item) => (
            <article key={item.title} className="resource-card">
              <span>{item.type}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <a href="#resources">Read more</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
