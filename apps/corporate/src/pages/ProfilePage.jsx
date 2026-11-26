import React, { useEffect, useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const defaults = { companyName: "", email: "", industry: "", location: "", plasticReductionGoalKg: "" };

export default function ProfilePage({ onCompanyNameChange }) {
  const { data, error, reload } = useApi(() => api("/api/corporate/profile"));
  const [form, setForm] = useState(defaults);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) setForm({ ...defaults, ...data.profile });
  }, [data]);

  if (!data) return <LoadState error={error} onRetry={reload} label="profile" />;

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });
    setSaving(true);

    try {
      const { companyName, email, industry, location, plasticReductionGoalKg } = form;
      const result = await api("/api/corporate/profile", {
        method: "PUT",
        body: { companyName, email, industry, location, plasticReductionGoalKg: Number(plasticReductionGoalKg) }
      });
      setForm({ ...defaults, ...result.profile });
      onCompanyNameChange(result.profile.companyName);
      setStatus({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface form-surface">
      <h3>Corporate Profile</h3>
      <form className="form-grid" onSubmit={onSave}>
        <label>
          Company Name
          <input name="companyName" value={form.companyName} onChange={onChange} required />
        </label>

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>

        <label>
          Industry
          <input name="industry" value={form.industry} onChange={onChange} required />
        </label>

        <label>
          Location
          <input name="location" value={form.location} onChange={onChange} required />
        </label>

        <label>
          Plastic Reduction Goal (kg)
          <input
            name="plasticReductionGoalKg"
            type="number"
            min="0"
            value={form.plasticReductionGoalKg}
            onChange={onChange}
            required
          />
        </label>

        <button className="primary-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
