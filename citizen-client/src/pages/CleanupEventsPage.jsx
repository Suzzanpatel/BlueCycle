import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5006";

export default function CleanupEventsPage() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("");

  const loadEvents = async () => {
    const response = await fetch(`${API}/api/events`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Failed to load events");
    setEvents(payload.events || []);
  };

  useEffect(() => {
    loadEvents().catch((error) => console.error(error.message));
  }, []);

  const joinEvent = async (eventId) => {
    try {
      const response = await fetch(`${API}/api/events/join/${eventId}`, { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Failed to join event");
      setStatus("Successfully joined cleanup event.");
      await loadEvents();
    } catch (error) {
      setStatus(error.message || "Unable to join event.");
    }
  };

  return (
    <section className="surface-card">
      <h3>Cleanup Events</h3>
      <p className="page-note">Join nearby community cleanups and contribute to measurable impact.</p>
      {status ? <p className="status success">{status}</p> : null}

      <div className="events-grid">
        {events.map((event) => (
          <article key={event._id} className="event-card">
            <h4>{event.eventName}</h4>
            <p>{event.location}</p>
            <small>{new Date(event.date).toLocaleDateString()}</small>
            <span>Organizer: {event.organizer}</span>
            <button className="primary-btn" onClick={() => joinEvent(event._id)}>
              Join
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
