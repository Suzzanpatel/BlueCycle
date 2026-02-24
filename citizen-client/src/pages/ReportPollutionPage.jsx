import React, { useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5006";

const initial = {
  title: "",
  description: "",
  location: "",
  severityLevel: "Moderate",
  image: null
};

export default function ReportPollutionPage() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);

  const onChange = (event) => {
    const { name, value, files } = event.target;
    if (name === "image") {
      setForm((prev) => ({ ...prev, image: files?.[0] || null }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setStatus({ type: "", text: "" });

    try {
      const body = new FormData();
      body.append("title", form.title);
      body.append("description", form.description);
      body.append("location", form.location);
      body.append("severityLevel", form.severityLevel);
      if (form.image) body.append("image", form.image);

      const response = await fetch(`${API}/api/citizen/report`, {
        method: "POST",
        body
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Failed to submit report");

      setStatus({ type: "success", text: "Pollution report submitted." });
      setForm(initial);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Submission failed." });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="surface-card form-card">
      <h3>Report Pollution</h3>
      <p className="page-note">Upload pollution evidence to support faster local cleanup response.</p>

      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={onChange} required />
        </label>

        <label>
          Description
          <textarea name="description" rows="4" value={form.description} onChange={onChange} required />
        </label>

        <label>
          Location
          <input name="location" value={form.location} onChange={onChange} required />
        </label>

        <label>
          Upload Image
          <input name="image" type="file" accept="image/*" onChange={onChange} />
        </label>

        <label>
          Severity Level
          <select name="severityLevel" value={form.severityLevel} onChange={onChange}>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </label>

        <button className="primary-btn" type="submit" disabled={sending}>
          {sending ? "Submitting..." : "Submit Report"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
