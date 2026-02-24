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

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5006";

export default function ImpactTrackingPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function loadImpact() {
      try {
        const response = await fetch(`${API}/api/citizen/impact`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load impact");
        setData(payload);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadImpact();
  }, []);

  if (!data) return <p className="page-note">Loading impact metrics...</p>;

  return (
    <section className="stack-lg">
      <div className="metrics-grid impact">
        <article className="metric-card">
          <p>Total Reports Submitted</p>
          <h3>{data.summary.totalReportsSubmitted}</h3>
        </article>
        <article className="metric-card">
          <p>Events Joined</p>
          <h3>{data.summary.eventsJoined}</h3>
        </article>
        <article className="metric-card">
          <p>Plastic Cleanup Contribution (kg)</p>
          <h3>{data.summary.plasticCleanupContributionKg}</h3>
        </article>
      </div>

      <div className="badges-row">
        {data.achievements.map((badge) => (
          <span key={badge.title} className="badge-pill">{badge.title}</span>
        ))}
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Monthly Progress</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={data.progressOverTime}>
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
          <h3>Contribution Analytics</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={data.contributionAnalytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  );
}
