import React, { useEffect, useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const defaultProfile = { ngoName: "", email: "", phone: "", location: "", description: "" };

export default function ProfilePage({ onNgoNameChange }) {
  const { data, error, reload } = useApi(() => api("/api/ngo/profile"));
  const [profile, setProfile] = useState(defaultProfile);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) setProfile({ ...defaultProfile, ...data.profile });
  }, [data]);

  if (!data) return <LoadState error={error} onRetry={reload} label="NGO profile" />;

  const onChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });
    setSaving(true);

    try {
      const { ngoName, email, phone, location, description } = profile;
      const result = await api("/api/ngo/profile", {
        method: "PUT",
        body: { ngoName, email, phone, location, description }
      });
      setProfile({ ...defaultProfile, ...result.profile });
      onNgoNameChange(result.profile.ngoName);
      setStatus({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface-card form-card">
      <h3>NGO Profile</h3>
      <form className="form-grid" onSubmit={onSave}>
        <label>
          NGO Name
          <input name="ngoName" value={profile.ngoName} onChange={onChange} required />
        </label>

        <label>
          Email
          <input name="email" type="email" value={profile.email} onChange={onChange} required />
        </label>

        <label>
          Phone
          <input name="phone" value={profile.phone} onChange={onChange} required />
        </label>

        <label>
          Location
          <input name="location" value={profile.location} onChange={onChange} required />
        </label>

        <label>
          Description
          <textarea name="description" rows="4" value={profile.description} onChange={onChange} required />
        </label>

        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
