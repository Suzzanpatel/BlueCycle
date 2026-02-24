import GovernmentUser from "../models/GovernmentUser.js";
import PollutionReport from "../models/PollutionReport.js";
import CorporateCompliance from "../models/CorporateCompliance.js";
import Report from "../models/Report.js";

function monthKey(dateValue) {
  return new Date(dateValue).toLocaleString("en-US", { month: "short" });
}

export async function getGovernmentDashboard(req, res) {
  try {
    const pollutionReports = await PollutionReport.find().sort({ reportedAt: 1 }).lean();
    const compliance = await CorporateCompliance.find().lean();

    const totalPollutionReports = pollutionReports.length;
    const pollutionHotspotsCount = pollutionReports.filter((r) => ["High", "Critical"].includes(r.severity)).length;
    const compliantCount = compliance.filter((c) => c.complianceStatus === "Compliant").length;
    const corporateComplianceRate = compliance.length
      ? Number(((compliantCount / compliance.length) * 100).toFixed(1))
      : 0;
    const activeCleanupProjects = pollutionReports.filter((r) => ["Moderate", "High", "Critical"].includes(r.severity)).length;

    const monthly = pollutionReports.reduce((acc, report) => {
      const month = monthKey(report.reportedAt);
      acc[month] = (acc[month] || 0) + report.level;
      return acc;
    }, {});

    const byRegion = pollutionReports.reduce((acc, report) => {
      acc[report.region] = (acc[report.region] || 0) + report.level;
      return acc;
    }, {});

    return res.status(200).json({
      metrics: {
        totalPollutionReports,
        pollutionHotspotsCount,
        corporateComplianceRate,
        activeCleanupProjects
      },
      pollutionTrendsOverTime: Object.entries(monthly).map(([month, value]) => ({ month, value })),
      pollutionByRegion: Object.entries(byRegion).map(([region, value]) => ({ region, value })),
      complianceBreakdown: [
        { name: "Compliant", value: compliantCount },
        { name: "Non-Compliant", value: compliance.length - compliantCount }
      ]
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard", error: error.message });
  }
}

export async function getCompliance(req, res) {
  try {
    const items = await CorporateCompliance.find().sort({ companyName: 1 }).lean();
    return res.status(200).json({ items });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load compliance data", error: error.message });
  }
}

export async function getPollutionMap(req, res) {
  try {
    const hotspots = await PollutionReport.find()
      .select("region locationName latitude longitude severity summary level")
      .sort({ reportedAt: -1 })
      .lean();

    return res.status(200).json({ hotspots });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load pollution map", error: error.message });
  }
}

export async function getReports(req, res) {
  try {
    const reports = await Report.find().sort({ reportDate: -1 }).lean();
    return res.status(200).json({ reports });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load reports", error: error.message });
  }
}

export async function getProfile(req, res) {
  try {
    let profile = await GovernmentUser.findOne().lean();

    if (!profile) {
      profile = await GovernmentUser.create({
        agencyName: "Coastal Regulation Authority",
        email: "policy@coastal.gov",
        department: "Marine Sustainability & Compliance",
        location: "Washington, DC"
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
}

export async function updateProfile(req, res) {
  try {
    const { agencyName, email, department, location } = req.body;

    if (!agencyName || !email || !department || !location) {
      return res.status(400).json({ message: "All profile fields are required." });
    }

    let profile = await GovernmentUser.findOne();

    if (!profile) {
      profile = new GovernmentUser({ agencyName, email, department, location });
    } else {
      profile.agencyName = agencyName;
      profile.email = email;
      profile.department = department;
      profile.location = location;
    }

    await profile.save();

    return res.status(200).json({ message: "Profile updated", profile });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Email is already in use." });
    }
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
}
