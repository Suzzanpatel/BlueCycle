import React, { useEffect, useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

const defaults = { name: "", email: "", phone: "", location: "", profilePicture: "" };

export default function ProfilePage({ onNameChange }) {
  const { data, error, reload } = useApi(() => api("/api/citizen/profile"));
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
      const { name, email, phone, location, profilePicture } = profile;
      const result = await api("/api/citizen/profile", {
        method: "PUT",
        body: { name, email, phone, location, profilePicture }
      });
      setProfile({ ...defaults, ...result.profile });
      onNameChange(result.profile.name);
      setStatus({ type: "success", text: "Profile updated." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface-card form-card">
      <h3>Citizen Profile</h3>
      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Name
          <input name="name" value={profile.name} onChange={onChange} required />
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
          Profile Picture URL
          <input name="profilePicture" type="url" value={profile.profilePicture} onChange={onChange} />
        </label>

        {profile.profilePicture ? (
          <img className="profile-preview" src={profile.profilePicture} alt="Profile preview" />
        ) : null}

        <button className="primary-btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
