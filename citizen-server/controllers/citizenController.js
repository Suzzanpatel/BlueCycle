import PollutionReport from "../models/PollutionReport.js";
import CleanupEvent from "../models/CleanupEvent.js";
import EventParticipation from "../models/EventParticipation.js";
import Achievement from "../models/Achievement.js";
import CitizenUser from "../models/CitizenUser.js";

function monthLabel(dateValue) {
  return new Date(dateValue).toLocaleString("en-US", { month: "short" });
}

export async function getCitizenDashboard(req, res) {
  try {
    const reports = await PollutionReport.find().lean();
    const participations = await EventParticipation.find().populate({ path: "eventId" }).lean();
    const achievements = await Achievement.find().lean();

    const totalPlasticContributedKg = participations.reduce(
      (sum, p) => sum + (p.eventId?.contributionKg || 0),
      0
    );

    const reportsByMonth = reports.reduce((acc, report) => {
      const key = monthLabel(report.createdAt);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const eventMap = participations.reduce((acc, p) => {
      const event = p.eventId?.eventName || "Unknown";
      acc[event] = (acc[event] || 0) + 1;
      return acc;
    }, {});

    const severityMap = reports.reduce((acc, report) => {
      acc[report.severityLevel] = (acc[report.severityLevel] || 0) + 1;
      return acc;
    }, {});

    return res.status(200).json({
      metrics: {
        totalPollutionReportsSubmitted: reports.length,
        cleanupEventsParticipated: participations.length,
        totalPlasticContributedKg,
        achievementBadges: achievements.length
      },
      badges: achievements.map((a) => a.title),
      activityOverTime: Object.entries(reportsByMonth).map(([month, value]) => ({ month, value })),
      participationByEvent: Object.entries(eventMap).map(([event, count]) => ({ event, count })),
      contributionTypes: Object.entries(severityMap).map(([name, value]) => ({ name, value }))
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard", error: error.message });
  }
}

export async function createPollutionReport(req, res) {
  try {
    const { title, description, location, severityLevel } = req.body;

    if (!title || !description || !location || !severityLevel) {
      return res.status(400).json({ message: "title, description, location, and severityLevel are required." });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

    const report = await PollutionReport.create({
      title,
      description,
      location,
      severityLevel,
      imageUrl
    });

    return res.status(201).json({ message: "Report submitted", report });
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit report", error: error.message });
  }
}

export async function getImpact(req, res) {
  try {
    const reports = await PollutionReport.find().lean();
    const participations = await EventParticipation.find().populate({ path: "eventId" }).lean();
    const achievements = await Achievement.find().lean();

    const plasticCleanupContributionKg = participations.reduce(
      (sum, p) => sum + (p.eventId?.contributionKg || 0),
      0
    );

    const progressByMonth = reports.reduce((acc, report) => {
      const month = monthLabel(report.createdAt);
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});

    const contributionAnalytics = [
      { name: "Reports", value: reports.length },
      { name: "Events", value: participations.length },
      { name: "Plastic (kg)", value: plasticCleanupContributionKg }
    ];

    return res.status(200).json({
      summary: {
        totalReportsSubmitted: reports.length,
        eventsJoined: participations.length,
        plasticCleanupContributionKg
      },
      achievements,
      progressOverTime: Object.entries(progressByMonth).map(([month, value]) => ({ month, value })),
      contributionAnalytics
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load impact", error: error.message });
  }
}

export async function getProfile(req, res) {
  try {
    let profile = await CitizenUser.findOne().lean();

    if (!profile) {
      profile = await CitizenUser.create({
        name: "Maya Rivers",
        email: "maya.rivers@example.com",
        phone: "+1-415-555-0188",
        location: "San Diego, USA",
        profilePicture: ""
      });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
}

export async function updateProfile(req, res) {
  try {
    const { name, email, phone, location, profilePicture } = req.body;

    if (!name || !email || !phone || !location) {
      return res.status(400).json({ message: "name, email, phone, and location are required." });
    }

    let profile = await CitizenUser.findOne();

    if (!profile) {
      profile = new CitizenUser({ name, email, phone, location, profilePicture: profilePicture || "" });
    } else {
      profile.name = name;
      profile.email = email;
      profile.phone = phone;
      profile.location = location;
      profile.profilePicture = profilePicture || "";
    }

    await profile.save();

    return res.status(200).json({ message: "Profile updated", profile });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: "Email already exists." });
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
}

export async function getEvents(req, res) {
  try {
    const events = await CleanupEvent.find().sort({ date: 1 }).lean();
    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load events", error: error.message });
  }
}

export async function joinEvent(req, res) {
  try {
    const { eventId } = req.params;

    const event = await CleanupEvent.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found." });

    const participation = await EventParticipation.findOneAndUpdate(
      { eventId },
      { eventId, joinedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ message: "Joined event", participation });
  } catch (error) {
    return res.status(500).json({ message: "Failed to join event", error: error.message });
  }
}
