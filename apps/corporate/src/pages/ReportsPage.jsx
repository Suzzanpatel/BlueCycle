import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function ReportsPage() {
  const { data, error, reload } = useApi(() => api("/api/corporate/reports"));

  if (!data) return <LoadState error={error} onRetry={reload} label="reports" />;
  const reports = data.reports || [];
  const summary = data.summary || { totalReports: 0, avgEsgScore: 0, totalReduction: 0 };

  return (
    <section className="stack-lg">
      <div className="grid-metrics reports">
        <article className="metric-card">
          <p>Total Reports</p>
          <h3>{summary.totalReports}</h3>
        </article>
        <article className="metric-card">
          <p>Average ESG Score</p>
          <h3>{summary.avgEsgScore}</h3>
        </article>
        <article className="metric-card">
          <p>Total Reduction (kg)</p>
          <h3>{summary.totalReduction.toLocaleString()}</h3>
        </article>
      </div>

      <article className="surface">
        <h3>ESG Trend Analytics</h3>
        <div className="chart-box">
          <ResponsiveContainer>
            {/* Reports arrive oldest-first, so the line reads forward in time. */}
            <LineChart data={reports.map((item) => ({ period: item.period, esgScore: item.esgScore }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="esgScore" stroke="#0f766e" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="surface">
        <h3>Report Library</h3>
        {reports.length === 0 ? <p className="empty-note">No reports published yet.</p> : null}
        <div className="list-grid">
          {reports.map((report) => (
            <div className="list-item" key={report._id}>
              <div>
                <strong>{report.title}</strong>
                <p>
                  {report.period} | ESG {report.esgScore} | Reduced {report.plasticReducedKg.toLocaleString()} kg
                </p>
              </div>
              <a className="ghost-btn" href={report.downloadUrl} target="_blank" rel="noreferrer">
                Download
              </a>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
