import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await fetch(`${API}/api/projects`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load projects");
        setProjects(data.projects || []);
      } catch (error) {
        console.error(error.message);
      }
    }

    loadProjects();
  }, []);

  return (
    <section className="surface">
      <h3>Cleanup Projects</h3>
      <p className="page-note">Discover NGO-led initiatives and sponsor measurable cleanup impact.</p>

      <div className="project-grid">
        {projects.map((project) => (
          <article key={project._id} className="project-card">
            <h4>{project.projectName}</h4>
            <p>{project.ngoName}</p>
            <span>{project.location}</span>
            <strong>Removal Goal: {project.plasticRemovalGoalKg} kg</strong>
            <button className="primary-btn">Fund Project</button>
          </article>
        ))}
      </div>
    </section>
  );
}
