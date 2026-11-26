import Project from "../models/Project.js";
import Funding from "../models/Funding.js";

export async function getProjects(req, res) {
  const projects = await Project.find().sort({ createdAt: -1 }).lean();

  const totals = await Funding.aggregate([{ $group: { _id: "$project", total: { $sum: "$amountUsd" } } }]);
  const fundedById = Object.fromEntries(totals.map((t) => [String(t._id), t.total]));

  return res.status(200).json({
    projects: projects.map((p) => ({ ...p, fundedUsd: fundedById[String(p._id)] || 0 }))
  });
}

export async function fundProject(req, res) {
  const amountUsd = Number(req.body?.amountUsd);
  if (!Number.isFinite(amountUsd) || amountUsd < 1) {
    return res.status(400).json({ message: "amountUsd must be a number of at least 1." });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });

  const funding = await Funding.create({ project: project._id, amountUsd });
  return res.status(201).json({ message: `Pledged $${amountUsd} to ${project.projectName}.`, funding });
}
