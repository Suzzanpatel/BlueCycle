import Project from "../models/Project.js";

export async function getProjects(req, res) {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ projects });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load projects", error: error.message });
  }
}
