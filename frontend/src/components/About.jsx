import React from "react";

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container split">
        <div>
          <p className="eyebrow">About</p>
          <h2 id="about-title">Turning ocean plastic crisis into coordinated climate action.</h2>
        </div>
        <div className="stacked-copy">
          <p>
            Every year, millions of tons of plastic enter marine ecosystems, harming biodiversity,
            food systems, and coastal livelihoods.
          </p>
          <p>
            Our solution is a digital ecosystem platform that connects data, collaboration, and
            accountability across the full plastic lifecycle.
          </p>
          <p>
            Our vision is a future where every stakeholder can participate in a transparent,
            incentive-driven system that restores ocean health at scale.
          </p>
        </div>
      </div>
    </section>
  );
}
