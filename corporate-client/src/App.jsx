import React, { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import FootprintEntryPage from "./pages/FootprintEntryPage";
import ReportsPage from "./pages/ReportsPage";
import ProjectsPage from "./pages/ProjectsPage";
import ProfilePage from "./pages/ProfilePage";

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
  const [companyName, setCompanyName] = useState("BlueWave Industries");

  const page = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage />;
      case "footprint":
        return <FootprintEntryPage />;
      case "reports":
        return <ReportsPage />;
      case "projects":
        return <ProjectsPage />;
      case "profile":
        return <ProfilePage onCompanyNameChange={setCompanyName} />;
      default:
        return <DashboardPage />;
    }
  }, [activeTab]);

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
        <main className="page-content">{page}</main>
      </div>
    </div>
  );
}
