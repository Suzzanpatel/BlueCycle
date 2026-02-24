import React from "react";

export default function Topbar({ agencyName, onMenu }) {
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Toggle menu">
        <span />
        <span />
        <span />
      </button>

      <div>
        <p className="kicker">Ocean Plastic Solution Ecosystem</p>
        <h1>{agencyName}</h1>
      </div>

      <button className="ghost-btn">Logout</button>
    </header>
  );
}
