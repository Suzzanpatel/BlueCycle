import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5005";

export default function ReportsPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/government/reports`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to fetch reports");
        setReports(data.reports || []);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadReports();
  }, []);

  return (
    <section className="surface-card">
      <h3>Policy and Environmental Reports</h3>
      <div className="report-list">
        {reports.map((report) => (
          <article className="report-item" key={report._id}>
            <div>
              <strong>{report.title}</strong>
              <p>{report.summary}</p>
              <small>{new Date(report.reportDate).toLocaleDateString()}</small>
            </div>
            <a className="ghost-btn" href={report.downloadUrl} target="_blank" rel="noreferrer">
              Download
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
