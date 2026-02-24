import React from "react";

export default function Sidebar({ tabs, activeTab, onSelect, isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="brand">
        <span className="brand-dot" />
        <div>
          <h2>Ocean Plastic</h2>
          <p>NGO Portal</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            className={activeTab === tab.id ? "active" : ""}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
