import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5007";

export default function ProjectManagementPage() {
  const [projects, setProjects] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState({ status: "active", location: "" });

  const fetchProjects = async () => {
    const response = await fetch(`${API}/api/admin/projects`, { headers: { "x-admin-role": "ADMIN" } });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to load projects");
    setProjects(payload.projects || []);
  };

  useEffect(() => {
    fetchProjects().catch((error) => console.error(error.message));
  }, []);

  const onEdit = (project) => {
    setEditingId(project._id);
    setDraft({ status: project.status, location: project.location });
  };

  const onSave = async (id) => {
    const response = await fetch(`${API}/api/admin/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-role": "ADMIN" },
      body: JSON.stringify(draft)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to update project");
    setEditingId("");
    await fetchProjects();
  };

  const onDelete = async (id) => {
    const response = await fetch(`${API}/api/admin/projects/${id}`, {
      method: "DELETE",
      headers: { "x-admin-role": "ADMIN" }
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to delete project");
    await fetchProjects();
  };

  return (
    <section className="surface-card">
      <h3>Project Management</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>NGO</th>
              <th>Location</th>
              <th>Status</th>
              <th>Goal (kg)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project._id}>
                <td>{project.projectName}</td>
                <td>{project.ngoName}</td>
                <td>
                  {editingId === project._id ? (
                    <input value={draft.location} onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))} />
                  ) : (
                    project.location
                  )}
                </td>
                <td>
                  {editingId === project._id ? (
                    <select value={draft.status} onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}>
                      <option value="planning">planning</option>
                      <option value="active">active</option>
                      <option value="completed">completed</option>
                    </select>
                  ) : (
                    project.status
                  )}
                </td>
                <td>{project.plasticCleanupGoalKg}</td>
                <td>
                  <div className="row-actions">
                    <button className="ghost-btn" onClick={() => onEdit(project)}>View</button>
                    {editingId === project._id ? (
                      <button className="primary-btn" onClick={() => onSave(project._id)}>Save</button>
                    ) : (
                      <button className="ghost-btn" onClick={() => onEdit(project)}>Edit</button>
                    )}
                    <button className="ghost-btn" onClick={() => onDelete(project._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
