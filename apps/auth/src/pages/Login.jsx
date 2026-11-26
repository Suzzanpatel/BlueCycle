import React, { useState } from "react";
import FormField from "../components/FormField";
import AuthMessage from "../components/AuthMessage";

import { api, DASHBOARD_URLS } from "../config";

export default function Login({ onSwitch }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email.";

    if (!form.password) next.password = "Password is required.";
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
      const data = await api("/api/auth/login", { method: "POST", body: form });
      const destination = DASHBOARD_URLS[data.user?.role];

      setStatus({
        type: "success",
        text: destination ? `Welcome, ${data.user.name}! Redirecting to your dashboard...` : data.message
      });
      setForm({ email: "", password: "" });

      if (destination) {
        setTimeout(() => window.location.assign(destination), 800);
      }
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Something went wrong." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2>Welcome back</h2>
      <p className="subhead">Login to continue your sustainability journey.</p>

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <FormField label="Email" id="login-email" error={errors.email}>
          <input
            id="login-email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </FormField>

        <FormField label="Password" id="login-password" error={errors.password}>
          <input
            id="login-password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
        </FormField>

        <button className="btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <AuthMessage type={status.type} text={status.text} />

      <p className="bottom-link">
        No account yet? <button type="button" onClick={onSwitch}>Create one</button>
      </p>
    </div>
  );
}
