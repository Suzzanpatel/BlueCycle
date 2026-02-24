import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5005";

const defaults = {
  agencyName: "",
  email: "",
  department: "",
  location: ""
};

export default function ProfilePage({ onAgencyNameChange }) {
  const [profile, setProfile] = useState(defaults);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/government/profile`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load profile");
        setProfile(data.profile || defaults);
        onAgencyNameChange(data.profile?.agencyName || "Government Portal");
      } catch (error) {
        console.error(error.message);
      }
    }

    loadProfile();
  }, [onAgencyNameChange]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/government/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update profile");
      setProfile(data.profile);
      onAgencyNameChange(data.profile.agencyName);
      setStatus({ type: "success", text: "Profile updated successfully." });
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Profile update failed." });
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

        <button className="primary-btn" type="submit">
          Save Profile
        </button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
