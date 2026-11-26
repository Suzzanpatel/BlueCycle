import Project from "./models/Project.js";
import Report from "./models/Report.js";
import PlasticEntry from "./models/PlasticEntry.js";

/** Inserts demo data into empty collections. Disable with SEED_DATA=false. */
export default async function seed() {
  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      { projectName: "Bali Coastal Recovery 2026", ngoName: "BlueOcean NGO", location: "Bali, Indonesia", plasticRemovalGoalKg: 120000 },
      { projectName: "Lagos Lagoon Cleanup", ngoName: "GreenTide Foundation", location: "Lagos, Nigeria", plasticRemovalGoalKg: 90000 },
      { projectName: "Rio Bay Restoration", ngoName: "MarineCare Network", location: "Rio de Janeiro, Brazil", plasticRemovalGoalKg: 76000 }
    ]);
  }

  if ((await Report.countDocuments()) === 0) {
    await Report.insertMany([
      { title: "Q1 ESG and Plastic Impact Report", period: "2026-Q1", esgScore: 78, plasticReducedKg: 9500, downloadUrl: "https://example.com/reports/q1-esg.pdf" },
      { title: "Q2 ESG and Plastic Impact Report", period: "2026-Q2", esgScore: 81, plasticReducedKg: 12000, downloadUrl: "https://example.com/reports/q2-esg.pdf" }
    ]);
  }

  if ((await PlasticEntry.countDocuments()) === 0) {
    await PlasticEntry.insertMany([
      { plasticType: "PET", quantityKg: 4200, source: "Bottling line A", date: new Date("2026-01-15") },
      { plasticType: "HDPE", quantityKg: 2600, source: "Detergent packaging", date: new Date("2026-02-12") },
      { plasticType: "LDPE", quantityKg: 1800, source: "Shrink wrap", date: new Date("2026-03-08") },
      { plasticType: "PP", quantityKg: 2100, source: "Caps and closures", date: new Date("2026-04-02") }
    ]);
  }
}
