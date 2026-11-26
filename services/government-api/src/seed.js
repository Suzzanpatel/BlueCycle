import PollutionReport from "./models/PollutionReport.js";
import CorporateCompliance from "./models/CorporateCompliance.js";
import Report from "./models/Report.js";

/** Inserts demo data into empty collections. Disable with SEED_DATA=false. */
export default async function seed() {
  const pollutionCount = await PollutionReport.countDocuments();
  if (pollutionCount === 0) {
    await PollutionReport.insertMany([
      {
        region: "West Coast",
        locationName: "San Pedro Bay",
        latitude: 33.7361,
        longitude: -118.2923,
        severity: "High",
        level: 82,
        summary: "Dense floating macroplastic near port channels.",
        reportedAt: new Date("2026-01-15")
      },
      {
        region: "East Coast",
        locationName: "Chesapeake Bay",
        latitude: 37.779,
        longitude: -76.1474,
        severity: "Moderate",
        level: 58,
        summary: "Microplastic concentration trending above baseline.",
        reportedAt: new Date("2026-02-10")
      },
      {
        region: "Gulf Region",
        locationName: "Mobile Bay",
        latitude: 30.7006,
        longitude: -88.0431,
        severity: "Critical",
        level: 93,
        summary: "Storm-runoff accumulation requiring urgent intervention.",
        reportedAt: new Date("2026-03-05")
      },
      {
        region: "Pacific Northwest",
        locationName: "Puget Sound",
        latitude: 47.6062,
        longitude: -122.3321,
        severity: "Low",
        level: 34,
        summary: "Routine monitoring indicates low but persistent debris.",
        reportedAt: new Date("2026-04-01")
      }
    ]);
  }

  const complianceCount = await CorporateCompliance.countDocuments();
  if (complianceCount === 0) {
    await CorporateCompliance.insertMany([
      { companyName: "AquaPack Global", plasticUsageKg: 120000, complianceStatus: "Compliant", esgScore: 84 },
      { companyName: "HarborGoods Inc", plasticUsageKg: 162500, complianceStatus: "Non-Compliant", esgScore: 61 },
      { companyName: "BlueSource Foods", plasticUsageKg: 98000, complianceStatus: "Compliant", esgScore: 79 },
      { companyName: "TideLine Retail", plasticUsageKg: 135000, complianceStatus: "Compliant", esgScore: 74 }
    ]);
  }

  const reportCount = await Report.countDocuments();
  if (reportCount === 0) {
    await Report.insertMany([
      {
        title: "National Marine Plastic Policy Brief",
        summary: "Policy recommendations to reduce coastal plastic leakage by 35% in five years.",
        reportDate: new Date("2026-02-12"),
        downloadUrl: "https://example.com/government/policy-brief-2026.pdf"
      },
      {
        title: "Environmental Monitoring Quarterly",
        summary: "Quarterly multi-region pollution metrics and enforcement actions.",
        reportDate: new Date("2026-03-31"),
        downloadUrl: "https://example.com/government/monitoring-q1-2026.pdf"
      }
    ]);
  }
}
