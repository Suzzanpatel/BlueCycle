import React, { useState } from "react";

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
            <button className="btn btn-ghost">Login</button>
            <button className="btn btn-primary">Signup</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
