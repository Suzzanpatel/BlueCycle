import React, { useState } from "react";
import { API_BASE_URL } from "../config";

const initialForm = { name: "", email: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus({ type: "", text: "" });

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Failed to send message");
      }

      setStatus({ type: "success", text: "Message sent successfully." });
      setForm(initialForm);
    } catch (error) {
      const text =
        error instanceof TypeError
          ? `Cannot reach the server at ${API_BASE_URL}. Is the landing API running?`
          : error.message || "Something went wrong.";
      setStatus({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="container contact-wrap">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Partner with us to scale ocean impact.</h2>
          <p>
            Tell us about your initiative and our team will reach out with collaboration options.
          </p>
        </div>

        <form className="contact-form" onSubmit={onSubmit}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Your full name"
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={onChange}
            placeholder="How can we collaborate?"
            rows="5"
            required
          />

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Message"}
          </button>

          {status.text && (
            <p className={`form-status ${status.type}`} role="status">
              {status.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
