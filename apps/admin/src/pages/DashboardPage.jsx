import React from "react";
import { useApi } from "@bluecycle/web-core";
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
import LoadState from "../components/LoadState";
import { api } from "../config";

const pieColors = ["#1d4ed8", "#0f766e", "#0ea5a7", "#94a3b8", "#f59e0b"];

export default function DashboardPage() {
  const { data: dashboard, error, reload } = useApi(() => api("/api/admin/dashboard"));

  if (!dashboard) return <LoadState error={error} onRetry={reload} label="admin dashboard" />;

  return (
    <section className="stack-lg">
      <div className="stats-grid">
        <StatCard label="Total Users" value={dashboard.metrics.totalUsersCount} note="Registered accounts" />
        <StatCard label="Cleanup Projects" value={dashboard.metrics.totalCleanupProjects} note="Platform-wide initiatives" />
        <StatCard label="Pollution Reports" value={dashboard.metrics.totalPollutionReports} note="Citizen submissions" />
        <StatCard
          label="Plastic Collected (kg)"
          value={dashboard.metrics.totalPlasticCollectedKg.toLocaleString()}
          note={`of ${dashboard.metrics.totalPlasticGoalKg.toLocaleString()} kg goal`}
        />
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
