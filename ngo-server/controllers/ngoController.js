import NGOUser from "../models/NGOUser.js";
import Project from "../models/Project.js";
import Volunteer from "../models/Volunteer.js";

const monthName = (dateString) => new Date(dateString).toLocaleString("en-US", { month: "short" });

export async function getNgoDashboard(req, res) {
  try {
    const projects = await Project.find().sort({ cleanupDate: 1 }).lean();
    const volunteers = await Volunteer.find().lean();

    const metrics = {
      totalCleanupProjects: projects.length,
      totalPlasticCollectedKg: projects.reduce((sum, item) => sum + (item.plasticCollectedKg || 0), 0),
      activeVolunteers: volunteers.filter((v) => v.participationStatus === "active").length,
      totalFundedProjects: projects.filter((p) => p.funded).length
    };

    const monthMap = {};
    projects.forEach((project) => {
      const month = monthName(project.cleanupDate);
      monthMap[month] = (monthMap[month] || 0) + (project.plasticCollectedKg || 0);
    });

    const locationMap = {};
    projects.forEach((project) => {
      locationMap[project.location] = (locationMap[project.location] || 0) + 1;
    });

    const statusMap = { active: 0, completed: 0, planning: 0 };
    projects.forEach((project) => {
      statusMap[project.status] = (statusMap[project.status] || 0) + 1;
    });

    return res.status(200).json({
      metrics,
      plasticCollectedOverTime: Object.entries(monthMap).map(([month, kg]) => ({ month, kg })),
      projectsByLocation: Object.entries(locationMap).map(([location, count]) => ({ location, count })),
      projectStatusBreakdown: Object.entries(statusMap).map(([name, value]) => ({ name, value }))
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load NGO dashboard.", error: error.message });
  }
}

export async function createNgoProject(req, res) {
  try {
    const {
      projectName,
      description,
      location,
      cleanupDate,
      plasticRemovalGoalKg,
      requiredVolunteers,
      status
    } = req.body;

    if (
      !projectName ||
      !description ||
      !location ||
      !cleanupDate ||
      plasticRemovalGoalKg === undefined ||
      requiredVolunteers === undefined ||
      !status
    ) {
      return res.status(400).json({ message: "All project fields are required." });
    }

    const project = await Project.create({
      projectName,
      description,
      location,
      cleanupDate,
      plasticRemovalGoalKg,
      requiredVolunteers,
      status,
      plasticCollectedKg: Math.round(Number(plasticRemovalGoalKg) * 0.34)
    });

    return res.status(201).json({ message: "Project created successfully.", project });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create project.", error: error.message });
  }
}

export async function getNgoProjects(req, res) {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ projects });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load projects.", error: error.message });
  }
}

export async function updateNgoProject(req, res) {
  try {
    const { id } = req.params;

    const project = await Project.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ message: "Project not found." });

    return res.status(200).json({ message: "Project updated.", project });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update project.", error: error.message });
  }
}

export async function deleteNgoProject(req, res) {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);
    if (!project) return res.status(404).json({ message: "Project not found." });

    return res.status(200).json({ message: "Project deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete project.", error: error.message });
  }
}

export async function getNgoVolunteers(req, res) {
  try {
    const volunteers = await Volunteer.find()
      .populate({ path: "assignedProject", select: "projectName" })
      .sort({ createdAt: -1 });

    const mapped = volunteers.map((item) => ({
      _id: item._id,
      name: item.name,
      email: item.email,
      participationStatus: item.participationStatus,
      assignedProjectName: item.assignedProject?.projectName || ""
    }));

    return res.status(200).json({ volunteers: mapped });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load volunteers.", error: error.message });
  }
}

export async function getNgoProfile(req, res) {
  try {
    let profile = await NGOUser.findOne().lean();

    if (!profile) {
      profile = await NGOUser.create({
        ngoName: "Ocean Guardian Alliance",
        email: "contact@oceanguardian.org",
        phone: "+1-415-555-0124",
        location: "San Diego, USA",
        description: "Community-first marine restoration NGO focused on coastal cleanup and plastic prevention."
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load NGO profile.", error: error.message });
  }
}

export async function updateNgoProfile(req, res) {
  try {
    const { ngoName, email, phone, location, description } = req.body;

    if (!ngoName || !email || !phone || !location || !description) {
      return res.status(400).json({ message: "All profile fields are required." });
    }

    let profile = await NGOUser.findOne();

    if (!profile) {
      profile = new NGOUser({ ngoName, email, phone, location, description });
    } else {
      profile.ngoName = ngoName;
      profile.email = email;
      profile.phone = phone;
      profile.location = location;
      profile.description = description;
    }

    await profile.save();
    return res.status(200).json({ message: "Profile updated.", profile });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Email already in use." });
    }
    return res.status(500).json({ message: "Failed to update NGO profile.", error: error.message });
  }
}
