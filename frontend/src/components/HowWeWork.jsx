import React from "react";

const cards = [
  {
    title: "Corporate",
    description:
      "Track supply-chain plastic flows, meet ESG commitments, and fund verified recovery projects."
  },
  {
    title: "NGO",
    description:
      "Access grants, coordinate cleanups, and publish trusted impact evidence in one workspace."
  },
  {
    title: "Citizen",
    description:
      "Join local actions, earn recognition, and monitor real outcomes from community participation."
  },
  {
    title: "Government",
    description:
      "Use shared dashboards for policy design, compliance monitoring, and regional impact planning."
  }
];

export default function HowWeWork() {
  return (
    <section className="section" id="how-we-work" aria-labelledby="work-title">
      <div className="container">
        <p className="eyebrow">How We Work</p>
        <h2 id="work-title">A multi-stakeholder model designed for measurable results.</h2>
        <div className="grid-cards">
          {cards.map((card) => (
            <article key={card.title} className="surface-card">
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
