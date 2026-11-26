import React from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function CompliancePage() {
  const { data, error, reload } = useApi(() => api("/api/government/compliance"));

  if (!data) return <LoadState error={error} onRetry={reload} label="compliance data" />;
  const rows = data.items || [];

  return (
    <section className="surface-card">
      <h3>Compliance Monitoring</h3>
      <p className="page-note">Corporate compliance records across monitored regions.</p>
      {rows.length === 0 ? <p className="empty-note">No compliance records yet.</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Plastic Usage (kg)</th>
              <th>Compliance Status</th>
              <th>ESG Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row._id}>
                <td>{row.companyName}</td>
                <td>{row.plasticUsageKg.toLocaleString()}</td>
                <td>{row.complianceStatus}</td>
                <td>{row.esgScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
