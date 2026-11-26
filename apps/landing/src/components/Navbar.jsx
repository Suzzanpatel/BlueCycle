import React, { useState } from "react";
import { AUTH_URL } from "../config";

const links = ["Home", "About", "How We Work", "Resources", "Contact"];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="navbar-wrap" id="home">
      <nav className="navbar container">
        <a className="logo" href="#home" aria-label="Ocean Plastic Solution Ecosystem home">
          <span className="logo-dot" />Ocean Plastic
        </a>

        <button
          className="menu-toggle"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-right ${isOpen ? "open" : ""}`}>
          <ul className="nav-links">
            {links.map((link) => {
              const id = link.toLowerCase().replace(/\s+/g, "-");
              return (
                <li key={link}>
                  <a href={`#${id}`} onClick={() => setIsOpen(false)}>
                    {link}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="nav-actions">
            <a className="btn btn-ghost" href={AUTH_URL}>
              Login
            </a>
            <a className="btn btn-primary" href={`${AUTH_URL}#signup`}>
              Signup
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
