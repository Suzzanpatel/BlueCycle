import { groupByMonth, pick } from "@bluecycle/server-core";
import PlatformStats from "../models/PlatformStats.js";
import { User, Project, PollutionReport } from "../models/external.js";

const countBy = (items, key) =>
  items.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {});

export async function getAdminDashboard(req, res) {
  const [users, projects, totalPollutionReports, stats] = await Promise.all([
    User().find().lean(),
    Project().find().lean(),
    PollutionReport().countDocuments(),
    PlatformStats.find().sort({ month: 1 }).lean()
  ]);

  const roles = countBy(users, "role");

  // Prefer real sign-ups per month; fall back to the demo trend data while there are none.
  const signupsByMonth = groupByMonth(users, (u) => u.createdAt).map(({ month, value }) => ({ month, count: value }));

  return res.status(200).json({
    metrics: {
      totalUsersCount: users.length,
      totalCorporates: roles.Corporate || 0,
      totalNgos: roles.NGO || 0,
      totalCitizens: roles.Citizen || 0,
      totalGovernmentUsers: roles.Government || 0,
      totalCleanupProjects: projects.length,
      totalPollutionReports,
      // Actual kg collected (previously this summed the projects' *goals*).
      totalPlasticCollectedKg: projects.reduce((sum, p) => sum + (p.plasticCollectedKg || 0), 0),
      totalPlasticGoalKg: projects.reduce((sum, p) => sum + (p.plasticRemovalGoalKg || 0), 0)
    },
    userGrowthOverTime: signupsByMonth.length
      ? signupsByMonth
      : stats.map((s) => ({ month: s.month, count: s.userGrowthCount })),
    projectsByStatus: Object.entries(countBy(projects, "status")).map(([status, count]) => ({ status, count })),
    usersByRole: Object.entries(roles).map(([role, value]) => ({ role, value }))
  });
}

export async function getUsers(req, res) {
  const users = await User().find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ users });
}

export async function updateUser(req, res) {
  const updates = pick(req.body, ["role", "status"]);
  const user = await User().findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).lean();
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.status(200).json({ message: "User updated", user });
}

export async function deleteUser(req, res) {
  const user = await User().findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.status(200).json({ message: "User deleted" });
}

export async function getProjects(req, res) {
  const projects = await Project().find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ projects });
}

export async function updateProject(req, res) {
  const updates = pick(req.body, ["status", "location"]);
  const project = await Project()
    .findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
    .lean();
  if (!project) return res.status(404).json({ message: "Project not found" });
  return res.status(200).json({ message: "Project updated", project });
}

export async function deleteProject(req, res) {
  const project = await Project().findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  return res.status(200).json({ message: "Project deleted" });
}

export async function getReports(req, res) {
  const [stats, reports, totalCleanupProjects] = await Promise.all([
    PlatformStats.find().sort({ month: 1 }).lean(),
    PollutionReport().find().select("createdAt").lean(),
    Project().countDocuments()
  ]);

  const reportsByMonth = groupByMonth(reports, (r) => r.createdAt);

  return res.status(200).json({
    summary: { totalPollutionReports: reports.length, totalCleanupProjects },
    cleanupTrends: stats.map((s) => ({ month: s.month, value: s.cleanupTrendValue })),
    pollutionTrends: reportsByMonth.length
      ? reportsByMonth
      : stats.map((s) => ({ month: s.month, value: s.pollutionTrendValue })),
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
}
