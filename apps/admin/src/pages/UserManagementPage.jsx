import React, { useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const ROLES = ["Corporate", "NGO", "Citizen", "Government", "Admin"];

export default function UserManagementPage() {
  const { data, error, reload } = useApi(() => api("/api/admin/users"));
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState({ role: "Citizen", status: "active" });
  const [status, setStatus] = useState({ type: "", text: "" });

  if (!data) return <LoadState error={error} onRetry={reload} label="users" />;
  const users = data.users || [];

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

  const onEdit = (user) => {
    setEditingId(user._id);
    setDraft({ role: user.role, status: user.status || "active" });
  };

  const onSave = (id) =>
    run(async () => {
      await api(`/api/admin/users/${id}`, { method: "PUT", body: draft });
      setEditingId("");
    }, "User updated.");

  const onDelete = (user) => {
    if (!window.confirm(`Delete ${user.email}? They will no longer be able to log in.`)) return;
    run(() => api(`/api/admin/users/${user._id}`, { method: "DELETE" }), "User deleted.");
  };

  return (
    <section className="surface-card">
      <h3>User Management</h3>
      {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      {users.length === 0 ? <p className="empty-note">No users have signed up yet.</p> : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const editing = editingId === user._id;
              return (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    {editing ? (
                      <select
                        aria-label="Role"
                        value={draft.role}
                        onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))}
                      >
                        {ROLES.map((role) => (
                          <option key={role}>{role}</option>
                        ))}
                      </select>
                    ) : (
                      user.role
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <select
                        aria-label="Status"
                        value={draft.status}
                        onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                      >
                        <option value="active">active</option>
                        <option value="inactive">inactive</option>
                      </select>
                    ) : (
                      user.status || "active"
                    )}
                  </td>
                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                  <td>
                    <div className="row-actions">
                      {editing ? (
                        <>
                          <button className="primary-btn" onClick={() => onSave(user._id)}>
                            Save
                          </button>
                          <button className="ghost-btn" onClick={() => setEditingId("")}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button className="ghost-btn" onClick={() => onEdit(user)}>
                          Edit
                        </button>
                      )}
                      <button className="ghost-btn" onClick={() => onDelete(user)}>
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
