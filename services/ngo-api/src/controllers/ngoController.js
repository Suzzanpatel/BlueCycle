import { groupByMonth, pick } from "@bluecycle/server-core";
import NGOUser from "../models/NGOUser.js";
import Project from "../models/Project.js";
import Volunteer from "../models/Volunteer.js";

const PROJECT_CREATE_FIELDS = [
  "projectName",
  "description",
  "location",
  "cleanupDate",
  "plasticRemovalGoalKg",
  "requiredVolunteers",
  "status"
];
const PROJECT_UPDATE_FIELDS = [...PROJECT_CREATE_FIELDS, "funded", "plasticCollectedKg"];
const PROFILE_FIELDS = ["ngoName", "email", "phone", "location", "description"];

const DEFAULT_PROFILE = {
  ngoName: "Ocean Guardian Alliance",
  email: "contact@oceanguardian.org",
  phone: "+1-415-555-0124",
  location: "San Diego, USA",
  description: "Community-first marine restoration NGO focused on coastal cleanup and plastic prevention."
};

const isBlank = (v) => v === undefined || v === null || v === "";

export async function getNgoDashboard(req, res) {
  const [projects, volunteers] = await Promise.all([
    Project.find().sort({ cleanupDate: 1 }).lean(),
    Volunteer.find().lean()
  ]);

  const locationMap = projects.reduce((acc, p) => {
    acc[p.location] = (acc[p.location] || 0) + 1;
    return acc;
  }, {});

  const statusMap = { active: 0, completed: 0, planning: 0 };
  projects.forEach((p) => {
    statusMap[p.status] = (statusMap[p.status] || 0) + 1;
  });

  return res.status(200).json({
    metrics: {
      totalCleanupProjects: projects.length,
      totalPlasticCollectedKg: projects.reduce((sum, p) => sum + (p.plasticCollectedKg || 0), 0),
      activeVolunteers: volunteers.filter((v) => v.participationStatus === "active").length,
      totalFundedProjects: projects.filter((p) => p.funded).length
    },
    plasticCollectedOverTime: groupByMonth(projects, (p) => p.cleanupDate, (p) => p.plasticCollectedKg).map(
      ({ month, value }) => ({ month, kg: value })
    ),
    projectsByLocation: Object.entries(locationMap).map(([location, count]) => ({ location, count })),
    projectStatusBreakdown: Object.entries(statusMap).map(([name, value]) => ({ name, value }))
  });
}

export async function createNgoProject(req, res) {
  const data = pick(req.body, PROJECT_CREATE_FIELDS);
  const missing = PROJECT_CREATE_FIELDS.filter((key) => isBlank(data[key]));
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}.` });
  }

  // A new project starts with nothing collected (previously a fabricated 34% of the goal).
  const project = await Project.create({ ...data, plasticCollectedKg: 0 });
  return res.status(201).json({ message: "Project created successfully.", project });
}

export async function getNgoProjects(req, res) {
  const projects = await Project.find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ projects });
}

export async function updateNgoProject(req, res) {
  // Only whitelisted fields can be changed (previously the whole request body was applied).
  const updates = pick(req.body, PROJECT_UPDATE_FIELDS);
  const project = await Project.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!project) return res.status(404).json({ message: "Project not found." });

  return res.status(200).json({ message: "Project updated.", project });
}

export async function deleteNgoProject(req, res) {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });

  // Unassign volunteers so they don't point at a deleted project.
  await Volunteer.updateMany({ assignedProject: project._id }, { assignedProject: null });
  return res.status(200).json({ message: "Project deleted." });
}

export async function getNgoVolunteers(req, res) {
  const volunteers = await Volunteer.find()
    .populate({ path: "assignedProject", select: "projectName" })
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json({
    volunteers: volunteers.map((v) => ({
      _id: v._id,
      name: v.name,
      email: v.email,
      participationStatus: v.participationStatus,
      assignedProjectName: v.assignedProject?.projectName || ""
    }))
  });
}

export async function getNgoProfile(req, res) {
  const profile = (await NGOUser.findOne().lean()) ?? (await NGOUser.create(DEFAULT_PROFILE));
  return res.status(200).json({ profile });
}

export async function updateNgoProfile(req, res) {
  const data = pick(req.body, PROFILE_FIELDS);
  const missing = PROFILE_FIELDS.filter((key) => isBlank(data[key]));
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}.` });
  }

  const profile = (await NGOUser.findOne()) ?? new NGOUser();
  profile.set(data);
  await profile.save();
  return res.status(200).json({ message: "Profile updated.", profile });
}
