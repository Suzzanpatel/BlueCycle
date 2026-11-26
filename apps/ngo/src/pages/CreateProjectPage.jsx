import React, { useState } from "react";
import { api } from "../config";

const initialForm = {
  projectName: "",
  description: "",
  location: "",
  cleanupDate: "",
  plasticRemovalGoalKg: "",
  requiredVolunteers: "",
  status: "planning"
};

export default function CreateProjectPage({ onCreated }) {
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
      await api("/api/ngo/projects", {
        method: "POST",
        body: {
          ...form,
          plasticRemovalGoalKg: Number(form.plasticRemovalGoalKg),
          requiredVolunteers: Number(form.requiredVolunteers)
        }
      });
      setStatus({ type: "success", text: "Project created successfully." });
      setForm(initialForm);
      onCreated?.();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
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
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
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
