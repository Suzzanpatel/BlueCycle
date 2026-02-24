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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5004";
const pieColors = ["#0f766e", "#1d4ed8", "#0ea5a7", "#64748b"];

export default function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/ngo/dashboard`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to fetch dashboard.");
        setData(payload);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadDashboard();
  }, []);

  if (!data) return <p className="page-note">Loading NGO dashboard...</p>;

  return (
    <section className="stack-lg">
      <div className="stats-grid">
        <StatCard label="Total Cleanup Projects" value={data.metrics.totalCleanupProjects} note="All-time portfolio" />
        <StatCard label="Plastic Collected (kg)" value={data.metrics.totalPlasticCollectedKg} note="Verified field logs" />
        <StatCard label="Active Volunteers" value={data.metrics.activeVolunteers} note="Current participants" />
        <StatCard label="Funded Projects" value={data.metrics.totalFundedProjects} note="Corporate-backed" />
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Plastic Collected Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={data.plasticCollectedOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="kg" stroke="#0f766e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="surface-card">
          <h3>Projects By Location</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={data.projectsByLocation}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="location" />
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
        <h3>Project Status Distribution</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data.projectStatusBreakdown} dataKey="value" nameKey="name" outerRadius={120} label>
                {data.projectStatusBreakdown.map((item, index) => (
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
