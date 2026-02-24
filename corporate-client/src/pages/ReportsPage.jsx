import React, { useEffect, useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({ totalReports: 0, avgEsgScore: 0, totalReduction: 0 });

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch(`${API}/api/corporate/reports`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load reports");
        setReports(data.reports || []);
        setSummary(data.summary || { totalReports: 0, avgEsgScore: 0, totalReduction: 0 });
      } catch (error) {
        console.error(error.message);
      }
    }

    loadReports();
  }, []);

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
          <h3>{summary.totalReduction}</h3>
        </article>
      </div>

      <article className="surface">
        <h3>ESG Trend Analytics</h3>
        <div className="chart-box">
          <ResponsiveContainer>
            <LineChart data={reports.map((item) => ({ period: item.period, esgScore: item.esgScore }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="esgScore" stroke="#0f766e" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="surface">
        <h3>Report Library</h3>
        <div className="list-grid">
          {reports.map((report) => (
            <div className="list-item" key={report._id}>
              <div>
                <strong>{report.title}</strong>
                <p>
                  {report.period} | ESG {report.esgScore} | Reduced {report.plasticReducedKg} kg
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
