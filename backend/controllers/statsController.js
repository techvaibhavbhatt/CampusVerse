const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Event = require("../models/Event");

function prizeValue(prize) {
  const digits = String(prize || "").replace(/[^0-9]/g, "");
  return digits ? Number(digits) : 0;
}

// Real numbers for the homepage hero. Nothing here is hardcoded.
const getStats = asyncHandler(async (req, res) => {
  const now = new Date();

  const [users, events, hackathons, closingSoon] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments({ $or: [{ deadline: { $gte: now } }, { deadline: null }] }),

    // Live hackathons that list a prize amount (contains a digit)
    Event.find({
      category: "Hackathon",
      deadline: { $gte: now },
      prize: { $regex: "\\d" },
    }).select("title prize organizer"),

    // Nearest real deadline. Only devpost/manual events are used because their
    // deadlines are genuine. Adzuna/Greenhouse deadlines are assumed.
    Event.findOne({
      deadline: { $gte: now },
      source: { $in: ["devpost", "manual"] },
    })
      .sort({ deadline: 1 })
      .select("title deadline category"),
  ]);

  // Show the hackathon with the biggest prize, not just the first one found
  const hackathon =
    hackathons.sort((a, b) => prizeValue(b.prize) - prizeValue(a.prize))[0] || null;

  res.json({ users, events, hackathon, closingSoon });
});

module.exports = { getStats };