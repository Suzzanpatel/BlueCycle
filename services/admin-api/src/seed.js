import PlatformStats from "./models/PlatformStats.js";

/**
 * Seeds demo monthly trend data (the only data the admin service owns).
 * Users, projects and reports come from the other services' databases.
 */
export default async function seed() {
  if ((await PlatformStats.countDocuments()) === 0) {
    await PlatformStats.insertMany([
      { month: "2026-01", userGrowthCount: 40, cleanupTrendValue: 12, pollutionTrendValue: 34 },
      { month: "2026-02", userGrowthCount: 58, cleanupTrendValue: 18, pollutionTrendValue: 29 },
      { month: "2026-03", userGrowthCount: 71, cleanupTrendValue: 24, pollutionTrendValue: 26 },
      { month: "2026-04", userGrowthCount: 85, cleanupTrendValue: 31, pollutionTrendValue: 21 }
    ]);
  }
}
