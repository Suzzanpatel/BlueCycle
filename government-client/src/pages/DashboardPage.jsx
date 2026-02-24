import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import KpiCard from "../components/KpiCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5005";
const pieColors = ["#0f766e", "#dc2626"];

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/government/dashboard`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load dashboard");
        setDashboard(data);
      } catch (error) {
        console.error(error.message);
      }
    }

    fetchDashboard();
  }, []);

  if (!dashboard) return <p className="page-note">Loading government dashboard...</p>;

  return (
    <section className="stack-lg">
      <div className="kpi-grid">
        <KpiCard title="Total Pollution Reports" value={dashboard.metrics.totalPollutionReports} note="Reported observations" />
        <KpiCard title="Pollution Hotspots" value={dashboard.metrics.pollutionHotspotsCount} note="Critical monitoring zones" />
        <KpiCard title="Compliance Rate" value={`${dashboard.metrics.corporateComplianceRate}%`} note="Corporate submissions" />
        <KpiCard title="Active Cleanup Projects" value={dashboard.metrics.activeCleanupProjects} note="In-progress interventions" />
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Pollution Trends Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={dashboard.pollutionTrendsOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="value" stroke="#0f766e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="surface-card">
          <h3>Pollution By Region</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={dashboard.pollutionByRegion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="surface-card">
        <h3>Compliance vs Non-Compliance</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={dashboard.complianceBreakdown} dataKey="value" nameKey="name" outerRadius={120} label>
                {dashboard.complianceBreakdown.map((item, index) => (
                  <Cell key={item.name} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}
