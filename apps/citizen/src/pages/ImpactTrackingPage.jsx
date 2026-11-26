import React from "react";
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
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";


export default function ImpactTrackingPage() {
  const { data, error, reload } = useApi(() => api("/api/citizen/impact"));

  if (!data) return <LoadState error={error} onRetry={reload} label="impact metrics" />;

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
          <span
            key={badge._id}
            className={`badge-pill ${badge.earned ? "" : "locked"}`}
            title={`${badge.description}${badge.earned ? " — earned" : " — not yet earned"}`}
          >
            {badge.earned ? "🏅 " : "🔒 "}
            {badge.title}
          </span>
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
