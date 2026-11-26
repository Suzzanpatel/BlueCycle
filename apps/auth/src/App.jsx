import React, { useState } from "react";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  // The landing page links to "#signup" to open the signup tab directly.
  const [activePage, setActivePage] = useState(() =>
    window.location.hash === "#signup" ? "signup" : "login"
  );

  return (
    <div className="auth-shell">
      <div className="bg-orb bg-orb-left" />
      <div className="bg-orb bg-orb-right" />

      <main className="auth-main">
        <section className="hero-panel">
          <p className="kicker">Ocean Plastic Solution Ecosystem</p>
          <h1>Secure access for global impact collaboration.</h1>
          <p>
            Welcome to a trusted platform connecting Corporate, NGO, Citizen, and Government
            stakeholders with transparent, measurable outcomes.
          </p>
        </section>

        <section className="auth-panel">
          <div className="switcher" role="tablist" aria-label="Authentication pages">
            <button
              className={activePage === "login" ? "active" : ""}
              onClick={() => setActivePage("login")}
              role="tab"
              aria-selected={activePage === "login"}
            >
              Login
            </button>
            <button
              className={activePage === "signup" ? "active" : ""}
              onClick={() => setActivePage("signup")}
              role="tab"
              aria-selected={activePage === "signup"}
            >
              Signup
            </button>
          </div>

          {activePage === "login" ? (
            <Login onSwitch={() => setActivePage("signup")} />
          ) : (
            <Signup onSwitch={() => setActivePage("login")} />
          )}
        </section>
      </main>
    </div>
  );
}
