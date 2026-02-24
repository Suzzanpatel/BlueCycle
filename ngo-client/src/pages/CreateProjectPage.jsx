import React, { useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5004";

const initialForm = {
  projectName: "",
  description: "",
  location: "",
  cleanupDate: "",
  plasticRemovalGoalKg: "",
  requiredVolunteers: "",
  status: "active"
};

export default function CreateProjectPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/ngo/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          plasticRemovalGoalKg: Number(form.plasticRemovalGoalKg),
          requiredVolunteers: Number(form.requiredVolunteers)
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Failed to create project.");

      setStatus({ type: "success", text: "Project created successfully." });
      setForm(initialForm);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Failed to create project." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="surface-card form-card">
      <h3>Create Cleanup Project</h3>
      <p className="page-note">Publish a new cleanup initiative and align volunteers and funding support.</p>

      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Project Name
          <input name="projectName" value={form.projectName} onChange={onChange} required />
        </label>

        <label>
          Description
          <textarea name="description" value={form.description} onChange={onChange} rows="4" required />
        </label>

        <label>
          Location
          <input name="location" value={form.location} onChange={onChange} required />
        </label>

        <label>
          Cleanup Date
          <input name="cleanupDate" type="date" value={form.cleanupDate} onChange={onChange} required />
        </label>

        <label>
          Plastic Removal Goal (kg)
          <input
            name="plasticRemovalGoalKg"
            type="number"
            min="0"
            value={form.plasticRemovalGoalKg}
            onChange={onChange}
            required
          />
        </label>

        <label>
          Required Volunteers
          <input
            name="requiredVolunteers"
            type="number"
            min="1"
            value={form.requiredVolunteers}
            onChange={onChange}
            required
          />
        </label>

        <label>
          Status
          <select name="status" value={form.status} onChange={onChange}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="planning">Planning</option>
          </select>
        </label>

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create Project"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
