import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5005";

export default function CompliancePage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    async function loadCompliance() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/government/compliance`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to fetch compliance data");
        setRows(data.items || []);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadCompliance();
  }, []);

  return (
    <section className="surface-card">
      <h3>Compliance Monitoring</h3>
      <p className="page-note">Live corporate compliance records across monitored regions.</p>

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
                <td>{row.plasticUsageKg}</td>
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
