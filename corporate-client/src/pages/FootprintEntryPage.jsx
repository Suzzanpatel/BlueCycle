import React, { useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const initial = {
  plasticType: "PET",
  quantityKg: "",
  source: "",
  date: ""
};

export default function FootprintEntryPage() {
  const [form, setForm] = useState(initial);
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
      const response = await fetch(`${API}/api/corporate/footprint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plasticType: form.plasticType,
          quantityKg: Number(form.quantityKg),
          source: form.source,
          date: form.date
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to submit entry");
      setStatus({ type: "success", text: "Plastic footprint entry saved." });
      setForm(initial);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Submission failed." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="surface form-surface">
      <h3>Plastic Footprint Entry</h3>
      <p className="page-note">Record operational plastic usage for compliance and ESG reporting.</p>

      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Plastic Type
          <select name="plasticType" value={form.plasticType} onChange={onChange} required>
            <option value="PET">PET</option>
            <option value="HDPE">HDPE</option>
            <option value="LDPE">LDPE</option>
            <option value="PP">PP</option>
            <option value="PVC">PVC</option>
          </select>
        </label>

        <label>
          Quantity (kg)
          <input
            name="quantityKg"
            type="number"
            min="0"
            step="0.1"
            value={form.quantityKg}
            onChange={onChange}
            required
          />
        </label>

        <label>
          Source
          <input name="source" value={form.source} onChange={onChange} placeholder="Packaging line A" required />
        </label>

        <label>
          Date
          <input name="date" type="date" value={form.date} onChange={onChange} required />
        </label>

        <button className="primary-btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Entry"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
