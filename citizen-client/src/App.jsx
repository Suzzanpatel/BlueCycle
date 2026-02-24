import React, { useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import ReportPollutionPage from "./pages/ReportPollutionPage";
import CleanupEventsPage from "./pages/CleanupEventsPage";
import ImpactTrackingPage from "./pages/ImpactTrackingPage";
import ProfilePage from "./pages/ProfilePage";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "report", label: "Report Pollution" },
  { id: "events", label: "Cleanup Events" },
  { id: "impact", label: "Impact Tracking" },
  { id: "profile", label: "Profile" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState("Maya Rivers");

  const content = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage />;
      case "report":
        return <ReportPollutionPage />;
      case "events":
        return <CleanupEventsPage />;
      case "impact":
        return <ImpactTrackingPage />;
      case "profile":
        return <ProfilePage onNameChange={setUserName} />;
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

      <div className="content-shell">
        <Topbar name={userName} onMenu={() => setMenuOpen((prev) => !prev)} />
        <main className="page-shell">{content}</main>
      </div>
    </div>
  );
}
