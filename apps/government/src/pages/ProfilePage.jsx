import React, { useEffect, useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const defaults = { agencyName: "", email: "", department: "", location: "" };

export default function ProfilePage({ onAgencyNameChange }) {
  const { data, error, reload } = useApi(() => api("/api/government/profile"));
  const [profile, setProfile] = useState(defaults);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) setProfile({ ...defaults, ...data.profile });
  }, [data]);

  if (!data) return <LoadState error={error} onRetry={reload} label="profile" />;

  const onChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });
    setSaving(true);

    try {
      const { agencyName, email, department, location } = profile;
      const result = await api("/api/government/profile", {
        method: "PUT",
        body: { agencyName, email, department, location }
      });
      setProfile({ ...defaults, ...result.profile });
      onAgencyNameChange(result.profile.agencyName);
      setStatus({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface-card profile-card">
      <h3>Government Profile</h3>
      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Agency Name
          <input name="agencyName" value={profile.agencyName} onChange={onChange} required />
        </label>

        <label>
          Email
          <input name="email" type="email" value={profile.email} onChange={onChange} required />
        </label>

        <label>
          Department
          <input name="department" value={profile.department} onChange={onChange} required />
        </label>

        <label>
          Location
          <input name="location" value={profile.location} onChange={onChange} required />
        </label>

        <button className="primary-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
