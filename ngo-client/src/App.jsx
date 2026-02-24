import React, { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import CreateProjectPage from "./pages/CreateProjectPage";
import ManageProjectsPage from "./pages/ManageProjectsPage";
import VolunteersPage from "./pages/VolunteersPage";
import ProfilePage from "./pages/ProfilePage";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "create-project", label: "Create Project" },
  { id: "manage-projects", label: "Manage Projects" },
  { id: "volunteers", label: "Volunteers" },
  { id: "profile", label: "Profile" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [ngoName, setNgoName] = useState("Ocean Guardian Alliance");

  const currentPage = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage />;
      case "create-project":
        return <CreateProjectPage />;
      case "manage-projects":
        return <ManageProjectsPage />;
      case "volunteers":
        return <VolunteersPage />;
      case "profile":
        return <ProfilePage onNgoNameChange={setNgoName} />;
      default:
        return <DashboardPage />;
    }
  }, [activeTab]);

  return (
    <div className="layout-root">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        isOpen={isSidebarOpen}
        onSelect={(tabId) => {
          setActiveTab(tabId);
          setIsSidebarOpen(false);
        }}
      />

      <div className="layout-main">
        <Topbar ngoName={ngoName} onMenuClick={() => setIsSidebarOpen((prev) => !prev)} />
        <main className="page-wrap">{currentPage}</main>
      </div>
    </div>
  );
}
