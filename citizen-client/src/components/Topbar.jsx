import React from "react";

export default function Topbar({ name, onMenu }) {
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Toggle sidebar">
        <span />
        <span />
        <span />
      </button>

      <div>
        <p className="kicker">Ocean Plastic Solution Ecosystem</p>
        <h1>{name}</h1>
      </div>

      <div className="top-actions">
        <button className="icon-btn" aria-label="Notifications">🔔</button>
        <button className="ghost-btn">Logout</button>
      </div>
    </header>
  );
}
