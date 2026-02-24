import User from "../models/User.js";
import Project from "../models/Project.js";
import PollutionReport from "../models/PollutionReport.js";
import PlatformStats from "../models/PlatformStats.js";

export async function getAdminDashboard(req, res) {
  try {
    const users = await User.find().lean();
    const projects = await Project.find().lean();
    const pollutionReports = await PollutionReport.find().lean();
    const stats = await PlatformStats.find().sort({ createdAt: 1 }).lean();

    const metrics = {
      totalUsersCount: users.length,
      totalCorporates: users.filter((u) => u.role === "Corporate").length,
      totalNgos: users.filter((u) => u.role === "NGO").length,
      totalCitizens: users.filter((u) => u.role === "Citizen").length,
      totalGovernmentUsers: users.filter((u) => u.role === "Government").length,
      totalCleanupProjects: projects.length,
      totalPollutionReports: pollutionReports.length,
      totalPlasticCollectedKg: projects.reduce((sum, p) => sum + p.plasticCleanupGoalKg, 0)
    };

    const projectStatusMap = projects.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    const roleMap = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    return res.status(200).json({
      metrics,
      userGrowthOverTime: stats.map((s) => ({ month: s.month, count: s.userGrowthCount })),
      projectsByStatus: Object.entries(projectStatusMap).map(([status, count]) => ({ status, count })),
      usersByRole: Object.entries(roleMap).map(([role, value]) => ({ role, value }))
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard", error: error.message });
  }
}

export async function getUsers(req, res) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load users", error: error.message });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { role, status } = req.body;

    const user = await User.findByIdAndUpdate(id, { role, status }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ message: "User updated", user });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update user", error: error.message });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ message: "User deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
}

export async function getProjects(req, res) {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ projects });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load projects", error: error.message });
  }
}

export async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const { status, location } = req.body;

    const project = await Project.findByIdAndUpdate(id, { status, location }, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ message: "Project not found" });

    return res.status(200).json({ message: "Project updated", project });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update project", error: error.message });
  }
}

export async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    return res.status(200).json({ message: "Project deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete project", error: error.message });
  }
}

export async function getReports(req, res) {
  try {
    const stats = await PlatformStats.find().sort({ createdAt: 1 }).lean();
    const totalPollutionReports = await PollutionReport.countDocuments();
    const totalCleanupProjects = await Project.countDocuments();

    return res.status(200).json({
      summary: {
        totalPollutionReports,
        totalCleanupProjects
      },
      cleanupTrends: stats.map((s) => ({ month: s.month, value: s.cleanupTrendValue })),
      pollutionTrends: stats.map((s) => ({ month: s.month, value: s.pollutionTrendValue })),
      downloadableReports: [
        {
          title: "Quarterly Platform Health Report",
          summary: "Cross-role participation, cleanup output, and compliance overview.",
          downloadUrl: "https://example.com/admin/quarterly-health-report.pdf"
        },
        {
          title: "Pollution & Cleanup Analytics Pack",
          summary: "Trends and region-level insights for executive planning.",
          downloadUrl: "https://example.com/admin/pollution-cleanup-pack.pdf"
        }
      ]
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load reports", error: error.message });
  }
}
