import React, { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import CompliancePage from "./pages/CompliancePage";
import PollutionMapPage from "./pages/PollutionMapPage";
import ReportsPage from "./pages/ReportsPage";
import ProfilePage from "./pages/ProfilePage";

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
  const [agencyName, setAgencyName] = useState("Coastal Regulation Authority");

  const page = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage />;
      case "compliance":
        return <CompliancePage />;
      case "pollution-map":
        return <PollutionMapPage />;
      case "reports":
        return <ReportsPage />;
      case "profile":
        return <ProfilePage onAgencyNameChange={setAgencyName} />;
      default:
        return <DashboardPage />;
    }
  }, [activeTab]);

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
        <main className="page-area">{page}</main>
      </div>
    </div>
  );
}
