import React from "react";

export default function Topbar({ ngoName, onMenuClick }) {
  return (
    <header className="topbar">
      <button className="menu-button" onClick={onMenuClick} aria-label="Toggle sidebar">
        <span />
        <span />
        <span />
      </button>

      <div>
        <p className="top-kicker">Ocean Plastic Solution Ecosystem</p>
        <h1>{ngoName}</h1>
      </div>

      <button className="ghost-button">Logout</button>
    </header>
  );
}
