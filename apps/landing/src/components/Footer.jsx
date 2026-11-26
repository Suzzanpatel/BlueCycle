import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>Ocean Plastic Solution Ecosystem</h3>
          <p>
            A premium digital platform accelerating transparent ocean plastic prevention and
            recovery worldwide.
          </p>
        </div>

        <div>
          <h4>Links</h4>
          <ul>
            <li>
              <a href="#home">Home</a>
            </li>
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#how-we-work">How We Work</a>
            </li>
            <li>
              <a href="#resources">Resources</a>
            </li>
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul>
            <li>Email: hello@oceanplastic.eco</li>
            <li>Phone: +1 (800) 410-2345</li>
            <li>San Francisco, CA</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
