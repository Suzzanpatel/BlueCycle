import React from "react";

export default function Sidebar({ tabs, activeTab, onSelect, isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="brand">
        <span className="brand-dot" />
        <div>
          <strong>Ocean Plastic</strong>
          <p>Admin Panel</p>
        </div>
      </div>

      <nav>
        {tabs.map((tab) => (
          <button key={tab.id} className={tab.id === activeTab ? "active" : ""} onClick={() => onSelect(tab.id)}>
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
