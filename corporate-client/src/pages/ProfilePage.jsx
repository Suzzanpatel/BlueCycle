import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const defaults = {
  companyName: "",
  email: "",
  industry: "",
  location: "",
  plasticReductionGoalKg: ""
};

export default function ProfilePage({ onCompanyNameChange }) {
  const [form, setForm] = useState(defaults);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API}/api/corporate/profile`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load profile");
        const profile = data.profile || defaults;
        setForm(profile);
        onCompanyNameChange(profile.companyName || "Corporate Dashboard");
      } catch (error) {
        console.error(error.message);
      }
    }

    loadProfile();
  }, [onCompanyNameChange]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API}/api/corporate/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          plasticReductionGoalKg: Number(form.plasticReductionGoalKg)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Profile update failed");

      setStatus({ type: "success", text: "Profile updated successfully." });
      onCompanyNameChange(data.profile.companyName);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Profile update failed." });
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

        <button className="primary-btn" type="submit">
          Save Profile
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
