import React, { useState } from "react";
import FormField from "../components/FormField";
import AuthMessage from "../components/AuthMessage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const roles = ["Corporate", "NGO", "Citizen", "Government"];

export default function Signup({ onSwitch }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Corporate"
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const next = {};

    if (!form.name.trim()) next.name = "Full name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email.";

    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Use at least 8 characters.";

    if (!form.confirmPassword) next.confirmPassword = "Please confirm your password.";
    else if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match.";
    }

    if (!roles.includes(form.role)) next.role = "Select a valid role.";

    return next;
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setStatus({ type: "", text: "" });

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        mode: "cors",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role
        })
      });
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { message: "Unexpected server response." };

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      setStatus({
        type: "success",
        text: data.message || "Account created. You can now login."
      });
      setForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "Corporate"
      });
    } catch (error) {
      const isNetworkError = error instanceof TypeError;
      setStatus({
        type: "error",
        text: isNetworkError
          ? "Cannot reach the server. Confirm backend is running on http://localhost:5000."
          : error.message || "Something went wrong."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Create account</h2>
      <p className="subhead">Join the platform with your stakeholder role.</p>

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <FormField label="Full Name" id="signup-name" error={errors.name}>
          <input
            id="signup-name"
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Your full name"
            autoComplete="name"
          />
        </FormField>

        <FormField label="Email" id="signup-email" error={errors.email}>
          <input
            id="signup-email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </FormField>

        <FormField label="Password" id="signup-password" error={errors.password}>
          <input
            id="signup-password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </FormField>

        <FormField
          label="Confirm Password"
          id="signup-confirm-password"
          error={errors.confirmPassword}
        >
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={onChange}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Role" id="signup-role" error={errors.role}>
          <select id="signup-role" name="role" value={form.role} onChange={onChange}>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </FormField>

        <button className="btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Signup"}
        </button>
      </form>

      <AuthMessage type={status.type} text={status.text} />

      <p className="bottom-link">
        Already registered? <button onClick={onSwitch}>Login</button>
      </p>
    </div>
  );
}
