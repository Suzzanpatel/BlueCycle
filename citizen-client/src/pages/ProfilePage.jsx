import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5006";

const defaults = {
  name: "",
  email: "",
  phone: "",
  location: "",
  profilePicture: ""
};

export default function ProfilePage({ onNameChange }) {
  const [profile, setProfile] = useState(defaults);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${API}/api/citizen/profile`);
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load profile");
        setProfile(payload.profile || defaults);
        onNameChange(payload.profile?.name || "Citizen");
      } catch (error) {
        console.error(error.message);
      }
    }

    load();
  }, [onNameChange]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API}/api/citizen/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Failed to save profile");
      setProfile(payload.profile);
      onNameChange(payload.profile.name);
      setStatus({ type: "success", text: "Profile updated." });
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Update failed." });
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
          <input name="profilePicture" value={profile.profilePicture} onChange={onChange} />
        </label>

        {profile.profilePicture ? <img className="profile-preview" src={profile.profilePicture} alt="profile preview" /> : null}

        <button className="primary-btn" type="submit">Save Profile</button>

        {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      </form>
    </section>
  );
}
