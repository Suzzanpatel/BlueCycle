import fs from "fs/promises";
import { groupByMonth, pick } from "@bluecycle/server-core";
import PollutionReport from "../models/PollutionReport.js";
import CleanupEvent from "../models/CleanupEvent.js";
import EventParticipation from "../models/EventParticipation.js";
import Achievement from "../models/Achievement.js";
import CitizenUser from "../models/CitizenUser.js";

const PROFILE_FIELDS = ["name", "email", "phone", "location", "profilePicture"];
const REQUIRED_PROFILE_FIELDS = ["name", "email", "phone", "location"];

const DEFAULT_PROFILE = {
  name: "Maya Rivers",
  email: "maya.rivers@example.com",
  phone: "+1-415-555-0188",
  location: "San Diego, USA",
  profilePicture: ""
};

/** Loads everything the dashboard and impact pages need and works out which badges are earned. */
async function loadActivity() {
  const [reports, participations, achievements] = await Promise.all([
    PollutionReport.find().sort({ createdAt: 1 }).lean(),
    EventParticipation.find().populate({ path: "eventId" }).lean(),
    Achievement.find().sort({ threshold: 1 }).lean()
  ]);

  // Ignore participations whose event has since been deleted.
  const joined = participations.filter((p) => p.eventId);
  const plasticKg = joined.reduce((sum, p) => sum + (p.eventId.contributionKg || 0), 0);
  const totals = { reports: reports.length, events: joined.length, plasticKg };

  const earned = achievements.filter((a) => totals[a.metric || "reports"] >= a.threshold);

  return { reports, joined, achievements, earned, totals };
}

export async function getCitizenDashboard(req, res) {
  const { reports, joined, earned, totals } = await loadActivity();

  const eventMap = joined.reduce((acc, p) => {
    acc[p.eventId.eventName] = (acc[p.eventId.eventName] || 0) + 1;
    return acc;
  }, {});

  const severityMap = reports.reduce((acc, r) => {
    acc[r.severityLevel] = (acc[r.severityLevel] || 0) + 1;
    return acc;
  }, {});

  return res.status(200).json({
    metrics: {
      totalPollutionReportsSubmitted: totals.reports,
      cleanupEventsParticipated: totals.events,
      totalPlasticContributedKg: totals.plasticKg,
      // Only badges whose threshold has been reached (previously every badge counted as earned).
      achievementBadges: earned.length
    },
    badges: earned.map((a) => a.title),
    activityOverTime: groupByMonth(reports, (r) => r.createdAt),
    participationByEvent: Object.entries(eventMap).map(([event, count]) => ({ event, count })),
    reportsBySeverity: Object.entries(severityMap).map(([name, value]) => ({ name, value }))
  });
}

export async function createPollutionReport(req, res) {
  const { title, description, location, severityLevel } = req.body ?? {};

  if (!title || !description || !location || !severityLevel) {
    // Don't keep an orphaned upload when the report itself is rejected.
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ message: "title, description, location, and severityLevel are required." });
  }

  try {
    const report = await PollutionReport.create({
      title,
      description,
      location,
      severityLevel,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : ""
    });
    return res.status(201).json({ message: "Report submitted", report });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    throw error;
  }
}

export async function getImpact(req, res) {
  const { reports, achievements, earned, totals } = await loadActivity();
  const earnedIds = new Set(earned.map((a) => String(a._id)));

  return res.status(200).json({
    summary: {
      totalReportsSubmitted: totals.reports,
      eventsJoined: totals.events,
      plasticCleanupContributionKg: totals.plasticKg
    },
    achievements: achievements.map((a) => ({ ...a, earned: earnedIds.has(String(a._id)) })),
    progressOverTime: groupByMonth(reports, (r) => r.createdAt),
    contributionAnalytics: [
      { name: "Reports", value: totals.reports },
      { name: "Events", value: totals.events },
      { name: "Plastic (kg)", value: totals.plasticKg }
    ]
  });
}

export async function getProfile(req, res) {
  const profile = (await CitizenUser.findOne().lean()) ?? (await CitizenUser.create(DEFAULT_PROFILE));
  return res.status(200).json({ profile });
}

export async function updateProfile(req, res) {
  const data = pick(req.body, PROFILE_FIELDS);
  const missing = REQUIRED_PROFILE_FIELDS.filter((key) => !data[key]);
  if (missing.length) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}.` });
  }

  const profile = (await CitizenUser.findOne()) ?? new CitizenUser();
  profile.set({ ...data, profilePicture: data.profilePicture || "" });
  await profile.save();
  return res.status(200).json({ message: "Profile updated", profile });
}

export async function getEvents(req, res) {
  const [events, participations] = await Promise.all([
    CleanupEvent.find().sort({ date: 1 }).lean(),
    EventParticipation.find().select("eventId").lean()
  ]);
  const joinedIds = new Set(participations.map((p) => String(p.eventId)));

  return res.status(200).json({
    events: events.map((e) => ({ ...e, joined: joinedIds.has(String(e._id)) }))
  });
}

export async function joinEvent(req, res) {
  const { eventId } = req.params;

  const event = await CleanupEvent.findById(eventId);
  if (!event) return res.status(404).json({ message: "Event not found." });

  const existing = await EventParticipation.findOne({ eventId });
  if (existing) {
    return res.status(200).json({ message: "You have already joined this event.", participation: existing });
  }

  const participation = await EventParticipation.create({ eventId });
  return res.status(201).json({ message: "Joined event", participation });
}
