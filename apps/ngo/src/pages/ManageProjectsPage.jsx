import React, { useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function ManageProjectsPage() {
  const { data, error, reload } = useApi(() => api("/api/ngo/projects"));
  const [editingId, setEditingId] = useState("");
  const [editDraft, setEditDraft] = useState({ status: "active", location: "", plasticCollectedKg: 0 });
  const [status, setStatus] = useState({ type: "", text: "" });

  if (!data) return <LoadState error={error} onRetry={reload} label="projects" />;
  const projects = data.projects || [];

  const startEdit = (project) => {
    setEditingId(project._id);
    setEditDraft({
      status: project.status,
      location: project.location,
      plasticCollectedKg: project.plasticCollectedKg ?? 0
    });
  };

  const run = async (action, successText) => {
    setStatus({ type: "", text: "" });
    try {
      await action();
      setStatus({ type: "success", text: successText });
      await reload();
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  };

  const saveEdit = (id) =>
    run(async () => {
      await api(`/api/ngo/projects/${id}`, {
        method: "PUT",
        body: { ...editDraft, plasticCollectedKg: Number(editDraft.plasticCollectedKg) }
      });
      setEditingId("");
    }, "Project updated.");

  const deleteProject = (project) => {
    if (!window.confirm(`Delete "${project.projectName}"? This cannot be undone.`)) return;
    run(() => api(`/api/ngo/projects/${project._id}`, { method: "DELETE" }), "Project deleted.");
  };

  return (
    <section className="surface-card">
      <h3>Manage Projects</h3>
      <p className="page-note">Update status, location and collected plastic, or remove projects.</p>
      {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      {projects.length === 0 ? <p className="empty-note">No projects yet. Create one from “Create Project”.</p> : null}

      <div className="list-grid">
        {projects.map((project) => (
          <article key={project._id} className="list-item">
            <div>
              <strong>{project.projectName}</strong>
              <p>
                {project.location} | {project.status} | Collected {project.plasticCollectedKg ?? 0} /{" "}
                {project.plasticRemovalGoalKg} kg | Volunteers: {project.requiredVolunteers}
              </p>
            </div>

            {editingId === project._id ? (
              <div className="inline-edit">
                <input
                  aria-label="Location"
                  value={editDraft.location}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, location: event.target.value }))}
                />
                <input
                  aria-label="Plastic collected (kg)"
                  type="number"
                  min="0"
                  value={editDraft.plasticCollectedKg}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, plasticCollectedKg: event.target.value }))}
                />
                <select
                  aria-label="Status"
                  value={editDraft.status}
                  onChange={(event) => setEditDraft((prev) => ({ ...prev, status: event.target.value }))}
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
                <button className="primary-button" onClick={() => saveEdit(project._id)}>
                  Save
                </button>
                <button className="ghost-button" onClick={() => setEditingId("")}>
                  Cancel
                </button>
              </div>
            ) : (
              <div className="actions">
                <button className="ghost-button" onClick={() => startEdit(project)}>
                  Edit
                </button>
                <button className="ghost-button" onClick={() => deleteProject(project)}>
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
