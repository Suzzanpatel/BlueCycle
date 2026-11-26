import React from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function ReportsPage() {
  const { data, error, reload } = useApi(() => api("/api/government/reports"));

  if (!data) return <LoadState error={error} onRetry={reload} label="reports" />;
  const reports = data.reports || [];

  return (
    <section className="surface-card">
      <h3>Policy and Environmental Reports</h3>
      {reports.length === 0 ? <p className="empty-note">No reports published yet.</p> : null}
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
