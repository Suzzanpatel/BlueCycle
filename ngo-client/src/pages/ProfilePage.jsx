import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5004";

const defaultProfile = {
  ngoName: "",
  email: "",
  phone: "",
  location: "",
  description: ""
};

export default function ProfilePage({ onNgoNameChange }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/ngo/profile`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load NGO profile.");
        setProfile(payload.profile);
        onNgoNameChange(payload.profile.ngoName || "NGO Portal");
      } catch (error) {
        console.error(error.message);
      }
    }

    loadProfile();
  }, [onNgoNameChange]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/ngo/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Failed to update profile.");

      setStatus({ type: "success", text: "Profile updated successfully." });
      setProfile(payload.profile);
      onNgoNameChange(payload.profile.ngoName);
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Failed to update profile." });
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

        <button className="primary-button" type="submit">
          Save Profile
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
