import React from "react";

export default function Topbar({ adminName, onMenu }) {
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Toggle sidebar">
        <span />
        <span />
        <span />
      </button>

      <div>
        <p className="kicker">Ocean Plastic Solution Ecosystem</p>
        <h1>{adminName}</h1>
      </div>

      <div className="top-actions">
        <button className="icon-btn" aria-label="Notifications">N</button>
        <button className="ghost-btn">Logout</button>
      </div>
    </header>
  );
}
