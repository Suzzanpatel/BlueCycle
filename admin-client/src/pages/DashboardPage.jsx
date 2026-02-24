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
import StatCard from "../components/StatCard";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5007";
const pieColors = ["#1d4ed8", "#0f766e", "#0ea5a7", "#94a3b8", "#f59e0b"];

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(`${API}/api/admin/dashboard`, {
          headers: { "x-admin-role": "ADMIN" }
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load dashboard");
        setDashboard(payload);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadDashboard();
  }, []);

  if (!dashboard) return <p className="page-note">Loading admin dashboard...</p>;

  return (
    <section className="stack-lg">
      <div className="stats-grid">
        <StatCard label="Total Users" value={dashboard.metrics.totalUsersCount} note="All registered accounts" />
        <StatCard label="Cleanup Projects" value={dashboard.metrics.totalCleanupProjects} note="Platform-wide initiatives" />
        <StatCard label="Pollution Reports" value={dashboard.metrics.totalPollutionReports} note="Incident submissions" />
        <StatCard label="Plastic Collected (kg)" value={dashboard.metrics.totalPlasticCollectedKg} note="Verified outcome" />
      </div>

      <div className="role-summary">
        <span>Corporate: {dashboard.metrics.totalCorporates}</span>
        <span>NGO: {dashboard.metrics.totalNgos}</span>
        <span>Citizen: {dashboard.metrics.totalCitizens}</span>
        <span>Government: {dashboard.metrics.totalGovernmentUsers}</span>
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>User Growth Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={dashboard.userGrowthOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#0f766e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="surface-card">
          <h3>Projects By Status</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={dashboard.projectsByStatus}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="surface-card">
        <h3>Users by Role</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={dashboard.usersByRole} dataKey="value" nameKey="role" outerRadius={120} label>
                {dashboard.usersByRole.map((item, index) => (
                  <Cell key={item.role} fill={pieColors[index % pieColors.length]} />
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
