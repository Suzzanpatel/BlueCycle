import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import FootprintEntryPage from "./pages/FootprintEntryPage";
import ReportsPage from "./pages/ReportsPage";
import ProjectsPage from "./pages/ProjectsPage";
import ProfilePage from "./pages/ProfilePage";
import { api } from "./config";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "footprint", label: "Plastic Footprint Entry" },
  { id: "reports", label: "Reports" },
  { id: "projects", label: "Cleanup Projects" },
  { id: "profile", label: "Profile" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [companyName, setCompanyName] = useState("Corporate Dashboard");

  useEffect(() => {
    api("/api/corporate/profile")
      .then((data) => setCompanyName(data.profile?.companyName || "Corporate Dashboard"))
      .catch(() => {});
  }, []);

  const pages = {
    dashboard: <DashboardPage />,
    footprint: <FootprintEntryPage />,
    reports: <ReportsPage />,
    projects: <ProjectsPage />,
    profile: <ProfilePage onCompanyNameChange={setCompanyName} />
  };

  return (
    <div className="layout-shell">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setSidebarOpen(false);
        }}
        isOpen={sidebarOpen}
      />

      <div className="content-shell">
        <Topbar companyName={companyName} onMenuClick={() => setSidebarOpen((v) => !v)} />
        <main className="page-content">{pages[activeTab] ?? pages.dashboard}</main>
      </div>
    </div>
  );
}
