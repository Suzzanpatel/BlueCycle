import React, { useState } from "react";
import FormField from "../components/FormField";
import AuthMessage from "../components/AuthMessage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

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
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        mode: "cors",
        body: JSON.stringify(form)
      });
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { message: "Unexpected server response." };

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      setStatus({ type: "success", text: data.message || "Login successful." });
      setForm({ email: "", password: "" });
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
        No account yet? <button onClick={onSwitch}>Create one</button>
      </p>
    </div>
  );
}
