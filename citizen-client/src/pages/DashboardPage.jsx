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
import MetricCard from "../components/MetricCard";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5006";
const pieColors = ["#0f766e", "#1d4ed8", "#0ea5a7", "#94a3b8"];

export default function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${API}/api/citizen/dashboard`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load dashboard");
        setData(payload);
      } catch (error) {
        console.error(error.message);
      }
    }

    load();
  }, []);

  if (!data) return <p className="page-note">Loading dashboard...</p>;

  return (
    <section className="stack-lg">
      <div className="metrics-grid">
        <MetricCard label="Reports Submitted" value={data.metrics.totalPollutionReportsSubmitted} note="Citizen incident logs" />
        <MetricCard label="Cleanup Events" value={data.metrics.cleanupEventsParticipated} note="Joined initiatives" />
        <MetricCard label="Plastic Contributed (kg)" value={data.metrics.totalPlasticContributedKg} note="Verified contribution" />
        <MetricCard label="Achievement Badges" value={data.metrics.achievementBadges} note="Impact milestones" />
      </div>

      <div className="badges-row">
        {data.badges.map((badge) => (
          <span key={badge} className="badge-pill">{badge}</span>
        ))}
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Activity Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={data.activityOverTime}>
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
          <h3>Participation by Event</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={data.participationByEvent}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="event" />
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
        <h3>Contribution Types</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data.contributionTypes} dataKey="value" nameKey="name" outerRadius={115} label>
                {data.contributionTypes.map((item, index) => (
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
