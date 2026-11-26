import Project from "./models/Project.js";
import Volunteer from "./models/Volunteer.js";

/** Inserts demo data into empty collections. Disable with SEED_DATA=false. */
export default async function seed() {
  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        projectName: "Pacific Coastline Recovery",
        description: "Monthly cleanup and waste segregation with local communities.",
        location: "California",
        cleanupDate: new Date("2026-03-12"),
        plasticRemovalGoalKg: 12000,
        requiredVolunteers: 140,
        status: "active",
        funded: true,
        plasticCollectedKg: 3800
      },
      {
        projectName: "Mangrove Debris Action",
        description: "Removing trapped plastic in estuarine mangroves.",
        location: "Kerala",
        cleanupDate: new Date("2026-01-20"),
        plasticRemovalGoalKg: 7600,
        requiredVolunteers: 95,
        status: "completed",
        funded: true,
        plasticCollectedKg: 7100
      },
      {
        projectName: "Harbor Circular Cleanup",
        description: "Port cleanup with reuse and recycling audit support.",
        location: "Cape Town",
        cleanupDate: new Date("2026-04-16"),
        plasticRemovalGoalKg: 9800,
        requiredVolunteers: 110,
        status: "planning",
        funded: false,
        plasticCollectedKg: 900
      }
    ]);
  }

  // Seeded independently of projects so a partially-seeded database still gets volunteers.
  if ((await Volunteer.countDocuments()) === 0) {
    const projects = await Project.find().sort({ createdAt: 1 }).limit(3).lean();
    const at = (i) => projects[i]?._id ?? null;
    await Volunteer.insertMany([
      { name: "Mia Carter", email: "mia.carter@example.org", assignedProject: at(0), participationStatus: "active" },
      { name: "Rohan Menon", email: "rohan.menon@example.org", assignedProject: at(1), participationStatus: "active" },
      { name: "Elena Novak", email: "elena.novak@example.org", assignedProject: at(2), participationStatus: "pending" }
    ]);
  }
}
