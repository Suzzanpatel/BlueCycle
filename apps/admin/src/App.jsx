import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import UserManagementPage from "./pages/UserManagementPage";
import ProjectManagementPage from "./pages/ProjectManagementPage";
import ReportsPage from "./pages/ReportsPage";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "users", label: "User Management" },
  { id: "projects", label: "Project Management" },
  { id: "reports", label: "Reports" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const pages = {
    dashboard: <DashboardPage />,
    users: <UserManagementPage />,
    projects: <ProjectManagementPage />,
    reports: <ReportsPage />
  };
  const page = pages[activeTab] ?? pages.dashboard;

  return (
    <div className="layout-root">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        isOpen={menuOpen}
        onSelect={(tabId) => {
          setActiveTab(tabId);
          setMenuOpen(false);
        }}
      />

      <div className="content-shell">
        <Topbar adminName="Admin Console" onMenu={() => setMenuOpen((prev) => !prev)} />
        <main className="page-shell">{page}</main>
      </div>
    </div>
  );
}
