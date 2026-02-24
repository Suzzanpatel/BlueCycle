import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5004";

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);

  useEffect(() => {
    async function loadVolunteers() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/ngo/volunteers`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load volunteers.");
        setVolunteers(payload.volunteers || []);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadVolunteers();
  }, []);

  return (
    <section className="surface-card">
      <h3>Volunteers</h3>
      <p className="page-note">Track assigned project participation and volunteer engagement status.</p>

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
