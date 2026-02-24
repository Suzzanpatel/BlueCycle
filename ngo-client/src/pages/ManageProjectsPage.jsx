import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5004";

export default function ManageProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [editDraft, setEditDraft] = useState({ status: "active", location: "" });

  const loadProjects = async () => {
    const response = await fetch(`${API_BASE_URL}/api/ngo/projects`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to load projects.");
    setProjects(payload.projects || []);
  };

  useEffect(() => {
    loadProjects().catch((error) => console.error(error.message));
  }, []);

  const startEdit = (project) => {
    setEditingId(project._id);
    setEditDraft({ status: project.status, location: project.location });
  };

  const saveEdit = async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/ngo/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editDraft)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to update project.");
    setEditingId("");
    await loadProjects();
  };

  const deleteProject = async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/ngo/projects/${id}`, {
      method: "DELETE"
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to delete project.");
    await loadProjects();
  };

  return (
    <section className="surface-card">
      <h3>Manage Projects</h3>
      <p className="page-note">Update status, location details, and archive completed initiatives.</p>

      <div className="list-grid">
        {projects.map((project) => (
          <article key={project._id} className="list-item">
            <div>
              <strong>{project.projectName}</strong>
              <p>
                {project.location} | Goal: {project.plasticRemovalGoalKg} kg | Volunteers: {project.requiredVolunteers}
              </p>
            </div>

            {editingId === project._id ? (
              <div className="inline-edit">
                <input
                  value={editDraft.location}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, location: event.target.value }))}
                />
                <select
                  value={editDraft.status}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, status: event.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="planning">Planning</option>
                </select>
                <button className="primary-button" onClick={() => saveEdit(project._id)}>
                  Save
                </button>
              </div>
            ) : (
              <div className="actions">
                <button className="ghost-button" onClick={() => startEdit(project)}>
                  Edit
                </button>
                <button className="ghost-button" onClick={() => deleteProject(project._id)}>
                  Delete
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
