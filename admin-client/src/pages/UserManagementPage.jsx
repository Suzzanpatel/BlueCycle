import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5007";

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [draft, setDraft] = useState({ role: "Citizen", status: "active" });

  const fetchUsers = async () => {
    const response = await fetch(`${API}/api/admin/users`, { headers: { "x-admin-role": "ADMIN" } });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to load users");
    setUsers(payload.users || []);
  };

  useEffect(() => {
    fetchUsers().catch((error) => console.error(error.message));
  }, []);

  const onEdit = (user) => {
    setEditingId(user._id);
    setDraft({ role: user.role, status: user.status });
  };

  const onSave = async (id) => {
    const response = await fetch(`${API}/api/admin/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-role": "ADMIN" },
      body: JSON.stringify(draft)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to update user");
    setEditingId("");
    await fetchUsers();
  };

  const onDelete = async (id) => {
    const response = await fetch(`${API}/api/admin/users/${id}`, {
      method: "DELETE",
      headers: { "x-admin-role": "ADMIN" }
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to delete user");
    await fetchUsers();
  };

  return (
    <section className="surface-card">
      <h3>User Management</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  {editingId === user._id ? (
                    <select value={draft.role} onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))}>
                      <option>Corporate</option>
                      <option>NGO</option>
                      <option>Citizen</option>
                      <option>Government</option>
                    </select>
                  ) : (
                    user.role
                  )}
                </td>
                <td>
                  {editingId === user._id ? (
                    <select value={draft.status} onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}>
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                    </select>
                  ) : (
                    user.status
                  )}
                </td>
                <td>
                  <div className="row-actions">
                    <button className="ghost-btn" onClick={() => onEdit(user)}>View</button>
                    {editingId === user._id ? (
                      <button className="primary-btn" onClick={() => onSave(user._id)}>Save</button>
                    ) : (
                      <button className="ghost-btn" onClick={() => onEdit(user)}>Edit</button>
                    )}
                    <button className="ghost-btn" onClick={() => onDelete(user._id)}>Delete</button>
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
