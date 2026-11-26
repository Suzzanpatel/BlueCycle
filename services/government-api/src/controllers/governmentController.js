import { groupByMonth, pick } from "@bluecycle/server-core";
import GovernmentUser from "../models/GovernmentUser.js";
import PollutionReport from "../models/PollutionReport.js";
import CorporateCompliance from "../models/CorporateCompliance.js";
import Report from "../models/Report.js";

const PROFILE_FIELDS = ["agencyName", "email", "department", "location"];

const DEFAULT_PROFILE = {
  agencyName: "Coastal Regulation Authority",
  email: "policy@coastal.gov",
  department: "Marine Sustainability & Compliance",
  location: "Washington, DC"
};

const HOTSPOT_SEVERITIES = ["High", "Critical"];
const ACTION_SEVERITIES = ["Moderate", "High", "Critical"];

export async function getGovernmentDashboard(req, res) {
  const [pollutionReports, compliance] = await Promise.all([
    PollutionReport.find().sort({ reportedAt: 1 }).lean(),
    CorporateCompliance.find().lean()
  ]);

  const compliantCount = compliance.filter((c) => c.complianceStatus === "Compliant").length;

  const byRegion = pollutionReports.reduce((acc, r) => {
    acc[r.region] = (acc[r.region] || 0) + r.level;
    return acc;
  }, {});

  return res.status(200).json({
    metrics: {
      totalPollutionReports: pollutionReports.length,
      pollutionHotspotsCount: pollutionReports.filter((r) => HOTSPOT_SEVERITIES.includes(r.severity)).length,
      corporateComplianceRate: compliance.length
        ? Number(((compliantCount / compliance.length) * 100).toFixed(1))
        : 0,
      // Reports at Moderate severity or above. (This was previously labelled "active cleanup
      // projects", but the government service has no project data — it counts reports.)
      reportsNeedingAction: pollutionReports.filter((r) => ACTION_SEVERITIES.includes(r.severity)).length
    },
    pollutionTrendsOverTime: groupByMonth(pollutionReports, (r) => r.reportedAt, (r) => r.level),
    pollutionByRegion: Object.entries(byRegion).map(([region, value]) => ({ region, value })),
    complianceBreakdown: [
      { name: "Compliant", value: compliantCount },
      { name: "Non-Compliant", value: compliance.length - compliantCount }
    ]
  });
}

export async function getCompliance(req, res) {
  const items = await CorporateCompliance.find().sort({ companyName: 1 }).lean();
  return res.status(200).json({ items });
}

export async function getPollutionMap(req, res) {
  const hotspots = await PollutionReport.find()
    .select("region locationName latitude longitude severity summary level reportedAt")
    .sort({ reportedAt: -1 })
    .lean();
  return res.status(200).json({ hotspots });
}

export async function getReports(req, res) {
  const reports = await Report.find().sort({ reportDate: -1 }).lean();
  return res.status(200).json({ reports });
}

export async function getProfile(req, res) {
  const profile = (await GovernmentUser.findOne().lean()) ?? (await GovernmentUser.create(DEFAULT_PROFILE));
  return res.status(200).json({ profile });
}

export async function updateProfile(req, res) {
  const data = pick(req.body, PROFILE_FIELDS);
  const missing = PROFILE_FIELDS.filter((key) => !data[key]);
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}.` });
  }

  const profile = (await GovernmentUser.findOne()) ?? new GovernmentUser();
  profile.set(data);
  await profile.save();
  return res.status(200).json({ message: "Profile updated successfully.", profile });
}
