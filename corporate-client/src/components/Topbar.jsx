import React from "react";

export default function Topbar({ companyName, onMenuClick }) {
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenuClick} aria-label="Toggle navigation">
        <span />
        <span />
        <span />
      </button>

      <div>
        <p className="topbar-kicker">Ocean Plastic Solution Ecosystem</p>
        <h1>{companyName}</h1>
      </div>

      <button className="logout-btn">Logout</button>
    </header>
  );
}
