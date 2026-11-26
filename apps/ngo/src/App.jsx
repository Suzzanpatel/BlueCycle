import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import CreateProjectPage from "./pages/CreateProjectPage";
import ManageProjectsPage from "./pages/ManageProjectsPage";
import VolunteersPage from "./pages/VolunteersPage";
import ProfilePage from "./pages/ProfilePage";
import { api } from "./config";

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
  const [ngoName, setNgoName] = useState("NGO Portal");

  // Show the real NGO name in the top bar from the start, not only after visiting Profile.
  useEffect(() => {
    api("/api/ngo/profile")
      .then((data) => setNgoName(data.profile?.ngoName || "NGO Portal"))
      .catch(() => {});
  }, []);

  const pages = {
    dashboard: <DashboardPage />,
    "create-project": <CreateProjectPage onCreated={() => setActiveTab("manage-projects")} />,
    "manage-projects": <ManageProjectsPage />,
    volunteers: <VolunteersPage />,
    profile: <ProfilePage onNgoNameChange={setNgoName} />
  };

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
        <main className="page-wrap">{pages[activeTab] ?? pages.dashboard}</main>
      </div>
    </div>
  );
}
