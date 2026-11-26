import CleanupEvent from "./models/CleanupEvent.js";
import Achievement from "./models/Achievement.js";

/** Inserts demo data into empty collections. Disable with SEED_DATA=false. */
export default async function seed() {
  const eventCount = await CleanupEvent.countDocuments();
  if (eventCount === 0) {
    await CleanupEvent.insertMany([
      {
        eventName: "Pacific Beach Cleanup Sprint",
        location: "San Diego",
        date: new Date("2026-03-10"),
        organizer: "Ocean Guardian NGO",
        contributionKg: 14
      },
      {
        eventName: "Harbor Plastic Recovery Day",
        location: "Los Angeles",
        date: new Date("2026-03-20"),
        organizer: "BlueTide Volunteers",
        contributionKg: 11
      },
      {
        eventName: "Coastal Community Sweep",
        location: "Santa Barbara",
        date: new Date("2026-04-05"),
        organizer: "Marine Future Network",
        contributionKg: 8
      }
    ]);
  }

  const achievementCount = await Achievement.countDocuments();
  if (achievementCount === 0) {
    await Achievement.insertMany([
      { title: "First Reporter", description: "Submitted your first pollution report", metric: "reports", threshold: 1 },
      { title: "Cleanup Starter", description: "Joined your first cleanup event", metric: "events", threshold: 1 },
      { title: "Impact Contributor", description: "Contributed 25kg cleanup effort", metric: "plasticKg", threshold: 25 }
    ]);
  }

  // Databases seeded before achievements had a `metric` field: fill it in for the built-in badges.
  await Achievement.updateMany({ title: "Cleanup Starter", metric: { $exists: false } }, { metric: "events" });
  await Achievement.updateMany({ title: "Impact Contributor", metric: { $exists: false } }, { metric: "plasticKg" });
}
