import React from "react";
import { AUTH_URL } from "../config";

// Illustrative figures for the marketing page — not live platform data.
const stats = [
  { label: "Plastic Tracked", value: "28.4M kg" },
  { label: "Active Projects", value: "412" },
  { label: "Global Partners", value: "168" },
  { label: "Citizen Contributors", value: "1.9M" }
];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div>
          <p className="eyebrow">Ocean Plastic Solution Ecosystem</p>
          <h1 id="hero-title">Build a cleaner ocean through one connected digital ecosystem.</h1>
          <p className="lead">
            Our mission is to unite corporations, NGOs, governments, and citizens to track,
            prevent, and recover ocean plastic with measurable, transparent impact.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={`${AUTH_URL}#signup`}>
              Start Your Impact
            </a>
            <a className="btn btn-ghost" href="#how-we-work">
              Explore Platform
            </a>
          </div>
        </div>

        <div className="stats-card" role="region" aria-label="Impact statistics">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-item">
              <p>{stat.value}</p>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
