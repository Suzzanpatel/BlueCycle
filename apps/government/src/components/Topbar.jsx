import React from "react";
import { logout } from "@bluecycle/web-core";
import { AUTH_URL } from "../config";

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

      <button className="ghost-btn" onClick={() => logout(AUTH_URL)}>
        Logout
      </button>
    </header>
  );
}
