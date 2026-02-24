import React from "react";

export default function Sidebar({ tabs, activeTab, onTabChange, isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="brand-block">
        <div className="brand-dot" />
        <div>
          <p className="brand-title">Ocean Plastic</p>
          <span>Corporate Console</span>
        </div>
      </div>

      <nav>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
