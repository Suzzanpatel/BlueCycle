import React, { useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function ProjectManagementPage() {
  const { data, error, reload } = useApi(() => api("/api/admin/projects"));
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState({ status: "active", location: "" });
  const [status, setStatus] = useState({ type: "", text: "" });

  if (!data) return <LoadState error={error} onRetry={reload} label="projects" />;
  const projects = data.projects || [];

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

  const onEdit = (project) => {
    setEditingId(project._id);
    setDraft({ status: project.status, location: project.location });
  };

  const onSave = (id) =>
    run(async () => {
      await api(`/api/admin/projects/${id}`, { method: "PUT", body: draft });
      setEditingId("");
    }, "Project updated.");

  const onDelete = (project) => {
    if (!window.confirm(`Delete "${project.projectName}"? This cannot be undone.`)) return;
    run(() => api(`/api/admin/projects/${project._id}`, { method: "DELETE" }), "Project deleted.");
  };

  return (
    <section className="surface-card">
      <h3>Project Management</h3>
      <p className="page-note">Cleanup projects created in the NGO portal.</p>
      {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      {projects.length === 0 ? <p className="empty-note">No projects yet.</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Location</th>
              <th>Status</th>
              <th>Collected (kg)</th>
              <th>Goal (kg)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => {
              const editing = editingId === project._id;
              return (
                <tr key={project._id}>
                  <td>{project.projectName}</td>
                  <td>
                    {editing ? (
                      <input
                        aria-label="Location"
                        value={draft.location}
                        onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                      />
                    ) : (
                      project.location
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <select
                        aria-label="Status"
                        value={draft.status}
                        onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                      >
                        <option value="planning">planning</option>
                        <option value="active">active</option>
                        <option value="completed">completed</option>
                      </select>
                    ) : (
                      project.status
                    )}
                  </td>
                  <td>{Number(project.plasticCollectedKg || 0).toLocaleString()}</td>
                  <td>{Number(project.plasticRemovalGoalKg || 0).toLocaleString()}</td>
                  <td>
                    <div className="row-actions">
                      {editing ? (
                        <>
                          <button className="primary-btn" onClick={() => onSave(project._id)}>
                            Save
                          </button>
                          <button className="ghost-btn" onClick={() => setEditingId("")}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button className="ghost-btn" onClick={() => onEdit(project)}>
                          Edit
                        </button>
                      )}
                      <button className="ghost-btn" onClick={() => onDelete(project)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
