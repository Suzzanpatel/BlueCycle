import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import CompliancePage from "./pages/CompliancePage";
import PollutionMapPage from "./pages/PollutionMapPage";
import ReportsPage from "./pages/ReportsPage";
import ProfilePage from "./pages/ProfilePage";
import { api } from "./config";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "compliance", label: "Compliance Monitoring" },
  { id: "pollution-map", label: "Pollution Map" },
  { id: "reports", label: "Reports" },
  { id: "profile", label: "Profile" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [agencyName, setAgencyName] = useState("Government Portal");

  useEffect(() => {
    api("/api/government/profile")
      .then((data) => setAgencyName(data.profile?.agencyName || "Government Portal"))
      .catch(() => {});
  }, []);

  const pages = {
    dashboard: <DashboardPage />,
    compliance: <CompliancePage />,
    "pollution-map": <PollutionMapPage />,
    reports: <ReportsPage />,
    profile: <ProfilePage onAgencyNameChange={setAgencyName} />
  };

  return (
    <div className="layout-root">
      <Sidebar
        tabs={tabs}
        activeTab={activeTab}
        open={menuOpen}
        onSelect={(id) => {
          setActiveTab(id);
          setMenuOpen(false);
        }}
      />

      <div className="content-area">
        <Topbar agencyName={agencyName} onMenu={() => setMenuOpen((prev) => !prev)} />
        <main className="page-area">{pages[activeTab] ?? pages.dashboard}</main>
      </div>
    </div>
  );
}
