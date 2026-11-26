import { groupByMonth, pick } from "@bluecycle/server-core";
import CorporateUser from "../models/CorporateUser.js";
import PlasticEntry from "../models/PlasticEntry.js";
import Report from "../models/Report.js";
import Funding from "../models/Funding.js";

const PROFILE_FIELDS = ["companyName", "email", "industry", "location", "plasticReductionGoalKg"];

const DEFAULT_PROFILE = {
  companyName: "BlueWave Industries",
  email: "sustainability@bluewave.com",
  industry: "Consumer Goods",
  location: "San Francisco, USA",
  plasticReductionGoalKg: 35000
};

const average = (values) =>
  values.length ? Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)) : null;

export async function getCorporateProfile(req, res) {
  const profile = (await CorporateUser.findOne().lean()) ?? (await CorporateUser.create(DEFAULT_PROFILE));
  return res.status(200).json({ profile });
}

export async function updateCorporateProfile(req, res) {
  const data = pick(req.body, PROFILE_FIELDS);
  const missing = PROFILE_FIELDS.filter((key) => data[key] === undefined || data[key] === "");
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}.` });
  }

  const profile = (await CorporateUser.findOne()) ?? new CorporateUser();
  profile.set(data);
  await profile.save();

  return res.status(200).json({ message: "Profile updated", profile });
}

export async function createFootprintEntry(req, res) {
  const { plasticType, quantityKg, source, date } = req.body ?? {};

  if (!plasticType || quantityKg === undefined || quantityKg === "" || !source || !date) {
    return res.status(400).json({ message: "plasticType, quantityKg, source, and date are required." });
  }

  const entry = await PlasticEntry.create({ plasticType, quantityKg, source, date });
  return res.status(201).json({ message: "Footprint entry saved", entry });
}

export async function getReports(req, res) {
  // Oldest first so the ESG trend chart reads left-to-right in time.
  const reports = await Report.find().sort({ period: 1 }).lean();

  return res.status(200).json({
    reports,
    summary: {
      totalReports: reports.length,
      avgEsgScore: average(reports.map((r) => r.esgScore)) ?? 0,
      totalReduction: reports.reduce((sum, r) => sum + r.plasticReducedKg, 0)
    }
  });
}

export async function getDashboardData(req, res) {
  const [entries, reports, fundingTotals] = await Promise.all([
    PlasticEntry.find().sort({ date: 1 }).lean(),
    Report.find().lean(),
    Funding.aggregate([{ $group: { _id: null, total: { $sum: "$amountUsd" } } }])
  ]);

  const categoryMap = entries.reduce((acc, item) => {
    acc[item.plasticType] = (acc[item.plasticType] || 0) + item.quantityKg;
    return acc;
  }, {});
  const usageByCategory = Object.entries(categoryMap).map(([category, value]) => ({ category, value }));

  return res.status(200).json({
    metrics: {
      totalPlasticUsed: entries.reduce((sum, e) => sum + e.quantityKg, 0),
      // Reduction comes from published impact reports (previously a hard-coded 22% of usage).
      plasticReduced: reports.reduce((sum, r) => sum + r.plasticReducedKg, 0),
      // Sum of real pledges made through "Fund Project" (previously reduction × 1.6).
      cleanupContributions: fundingTotals[0]?.total || 0,
      // null when there are no reports (previously a made-up fallback of 72).
      esgScore: average(reports.map((r) => r.esgScore))
    },
    usageOverTime: groupByMonth(entries, (e) => e.date, (e) => e.quantityKg),
    usageByCategory,
    plasticDistribution: usageByCategory.map((item) => ({ name: item.category, value: item.value }))
  });
}
