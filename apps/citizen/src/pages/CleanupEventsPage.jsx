import React, { useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function CleanupEventsPage() {
  const { data, error, reload } = useApi(() => api("/api/events"));
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} label="events" />;
  const events = data.events || [];

  const joinEvent = async (eventId) => {
    setBusyId(eventId);
    try {
      const result = await api(`/api/events/join/${eventId}`, { method: "POST" });
      setStatus({ type: "success", text: result.message || "Joined cleanup event." });
      await reload();
    } catch (err) {
      // Previously errors were shown in green with the "success" style.
      setStatus({ type: "error", text: err.message });
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="surface-card">
      <h3>Cleanup Events</h3>
      <p className="page-note">Join nearby community cleanups and contribute to measurable impact.</p>
      {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      {events.length === 0 ? <p className="empty-note">No upcoming events.</p> : null}

      <div className="events-grid">
        {events.map((event) => (
          <article key={event._id} className="event-card">
            <h4>{event.eventName}</h4>
            <p>{event.location}</p>
            <small>{new Date(event.date).toLocaleDateString()}</small>
            <span>Organizer: {event.organizer}</span>
            <button
              className={event.joined ? "ghost-btn" : "primary-btn"}
              onClick={() => joinEvent(event._id)}
              disabled={event.joined || busyId === event._id}
            >
              {event.joined ? "Joined ✓" : busyId === event._id ? "Joining..." : "Join"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
