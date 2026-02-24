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
  Bar
} from "recharts";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5007";

export default function ReportsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch(`${API}/api/admin/reports`, { headers: { "x-admin-role": "ADMIN" } });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load reports");
        setData(payload);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadReports();
  }, []);

  if (!data) return <p className="page-note">Loading reports...</p>;

  return (
    <section className="stack-lg">
      <div className="stats-grid reports">
        <Stat value={data.summary.totalPollutionReports} label="Total Pollution Reports" />
        <Stat value={data.summary.totalCleanupProjects} label="Cleanup Projects" />
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Cleanup Trends</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={data.cleanupTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#0f766e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="surface-card">
          <h3>Pollution Reports Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={data.pollutionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="value" stroke="#1d4ed8" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="surface-card">
        <h3>Download Reports</h3>
        <div className="download-list">
          {data.downloadableReports.map((item) => (
            <div className="download-item" key={item.title}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.summary}</p>
              </div>
              <a className="ghost-btn" href={item.downloadUrl} target="_blank" rel="noreferrer">
                Download
              </a>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <h3>{value}</h3>
    </article>
  );
}
