import CorporateUser from "../models/CorporateUser.js";
import PlasticEntry from "../models/PlasticEntry.js";
import Report from "../models/Report.js";

function monthKey(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}`;
}

export async function getCorporateProfile(req, res) {
  try {
    let profile = await CorporateUser.findOne().lean();

    if (!profile) {
      profile = await CorporateUser.create({
        companyName: "BlueWave Industries",
        email: "sustainability@bluewave.com",
        industry: "Consumer Goods",
        location: "San Francisco, USA",
        plasticReductionGoalKg: 35000
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
}

export async function updateCorporateProfile(req, res) {
  try {
    const { companyName, email, industry, location, plasticReductionGoalKg } = req.body;

    if (!companyName || !email || !industry || !location || plasticReductionGoalKg === undefined) {
      return res.status(400).json({ message: "All profile fields are required." });
    }

    let profile = await CorporateUser.findOne();

    if (!profile) {
      profile = new CorporateUser({
        companyName,
        email,
        industry,
        location,
        plasticReductionGoalKg
      });
    } else {
      profile.companyName = companyName;
      profile.email = email;
      profile.industry = industry;
      profile.location = location;
      profile.plasticReductionGoalKg = plasticReductionGoalKg;
    }

    await profile.save();
    return res.status(200).json({ message: "Profile updated", profile });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Email already in use." });
    }
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
}

export async function createFootprintEntry(req, res) {
  try {
    const { plasticType, quantityKg, source, date } = req.body;

    if (!plasticType || quantityKg === undefined || !source || !date) {
      return res.status(400).json({ message: "plasticType, quantityKg, source, and date are required." });
    }

    const entry = await PlasticEntry.create({
      plasticType,
      quantityKg,
      source,
      date
    });

    return res.status(201).json({ message: "Footprint entry saved", entry });
  } catch (error) {
    return res.status(500).json({ message: "Failed to save footprint entry", error: error.message });
  }
}

export async function getReports(req, res) {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }).lean();

    const summary = {
      totalReports: reports.length,
      avgEsgScore: reports.length
        ? Number((reports.reduce((sum, r) => sum + r.esgScore, 0) / reports.length).toFixed(1))
        : 0,
      totalReduction: reports.reduce((sum, r) => sum + r.plasticReducedKg, 0)
    };

    return res.status(200).json({ reports, summary });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load reports", error: error.message });
  }
}

export async function getDashboardData(req, res) {
  try {
    const entries = await PlasticEntry.find().sort({ date: 1 }).lean();

    const totalPlasticUsed = entries.reduce((sum, e) => sum + e.quantityKg, 0);
    const plasticReduced = Math.round(totalPlasticUsed * 0.22);

    const categoryMap = entries.reduce((acc, item) => {
      acc[item.plasticType] = (acc[item.plasticType] || 0) + item.quantityKg;
      return acc;
    }, {});

    const monthMap = entries.reduce((acc, item) => {
      const key = monthKey(new Date(item.date));
      acc[key] = (acc[key] || 0) + item.quantityKg;
      return acc;
    }, {});

    const reports = await Report.find().lean();
    const cleanupContributions = reports.reduce((sum, r) => sum + r.plasticReducedKg * 1.6, 0);
    const esgScore = reports.length
      ? Number((reports.reduce((sum, r) => sum + r.esgScore, 0) / reports.length).toFixed(1))
      : 72;

    const usageOverTime = Object.entries(monthMap).map(([month, value]) => ({ month, value }));
    const usageByCategory = Object.entries(categoryMap).map(([category, value]) => ({ category, value }));
    const plasticDistribution = usageByCategory.map((item) => ({ name: item.category, value: item.value }));

    return res.status(200).json({
      metrics: {
        totalPlasticUsed,
        plasticReduced,
        cleanupContributions,
        esgScore
      },
      usageOverTime,
      usageByCategory,
      plasticDistribution
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard", error: error.message });
  }
}
