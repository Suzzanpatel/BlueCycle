import React from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function VolunteersPage() {
  const { data, error, reload } = useApi(() => api("/api/ngo/volunteers"));

  if (!data) return <LoadState error={error} onRetry={reload} label="volunteers" />;
  const volunteers = data.volunteers || [];

  return (
    <section className="surface-card">
      <h3>Volunteers</h3>
      <p className="page-note">Track assigned project participation and volunteer engagement status.</p>
      {volunteers.length === 0 ? <p className="empty-note">No volunteers registered yet.</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Assigned Project</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {volunteers.map((volunteer) => (
              <tr key={volunteer._id}>
                <td>{volunteer.name}</td>
                <td>{volunteer.email}</td>
                <td>{volunteer.assignedProjectName || "Unassigned"}</td>
                <td>{volunteer.participationStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
