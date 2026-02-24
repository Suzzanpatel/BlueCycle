import React from "react";

export default function Sidebar({ tabs, activeTab, onSelect, open }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <span className="brand-dot" />
        <div>
          <strong>Ocean Plastic</strong>
          <p>Government Portal</p>
        </div>
      </div>

      <nav>
        {tabs.map((tab) => (
          <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => onSelect(tab.id)}>
            {tab.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
