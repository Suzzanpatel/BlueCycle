import React, { useState } from "react";
import { useApi } from "@bluecycle/web-core";
import LoadState from "../components/LoadState";
import { api } from "../config";

export default function ProjectsPage() {
  const { data, error, reload } = useApi(() => api("/api/projects"));
  const [amounts, setAmounts] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busyId, setBusyId] = useState("");

  if (!data) return <LoadState error={error} onRetry={reload} label="projects" />;
  const projects = data.projects || [];

  const fund = async (project) => {
    const amountUsd = Number(amounts[project._id]);
    if (!amountUsd || amountUsd < 1) {
      setStatus({ type: "error", text: "Enter an amount of at least $1." });
      return;
    }

    setBusyId(project._id);
    setStatus({ type: "", text: "" });
    try {
      const result = await api(`/api/projects/${project._id}/fund`, { method: "POST", body: { amountUsd } });
      setStatus({ type: "success", text: result.message });
      setAmounts((prev) => ({ ...prev, [project._id]: "" }));
      await reload();
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="surface">
      <h3>Cleanup Projects</h3>
      <p className="page-note">Discover NGO-led initiatives and sponsor measurable cleanup impact.</p>
      {status.text ? <p className={`status ${status.type}`}>{status.text}</p> : null}
      {projects.length === 0 ? <p className="empty-note">No projects available to fund yet.</p> : null}

      <div className="project-grid">
        {projects.map((project) => (
          <article key={project._id} className="project-card">
            <h4>{project.projectName}</h4>
            <p>{project.ngoName}</p>
            <span>{project.location}</span>
            <strong>Removal Goal: {project.plasticRemovalGoalKg.toLocaleString()} kg</strong>
            <small>Funded so far: ${Number(project.fundedUsd || 0).toLocaleString()}</small>
            <input
              type="number"
              min="1"
              placeholder="Amount (USD)"
              aria-label={`Funding amount for ${project.projectName}`}
              value={amounts[project._id] ?? ""}
              onChange={(e) => setAmounts((prev) => ({ ...prev, [project._id]: e.target.value }))}
            />
            <button className="primary-btn" onClick={() => fund(project)} disabled={busyId === project._id}>
              {busyId === project._id ? "Pledging..." : "Fund Project"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
