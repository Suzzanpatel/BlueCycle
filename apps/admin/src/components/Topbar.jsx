import React from "react";
import { logout } from "@bluecycle/web-core";
import { AUTH_URL } from "../config";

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
        <button className="ghost-btn" onClick={() => logout(AUTH_URL)}>
          Logout
        </button>
      </div>
    </header>
  );
}
