const syncEvents = require("../services/syncEvents");
const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");

const getEvents = asyncHandler(async (req, res) => {
  const { category, mode, search } = req.query;
  const limit = Math.min(Number(req.query.limit) || 120, 300);
  const filter = {};
  if (category) filter.category = category;
  if (mode) filter.mode = mode;
  if (search) {
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: safe, $options: "i" } },
      { organizer: { $regex: safe, $options: "i" } },
    ];
  }

  // Featured events (hiring hackathons, internships) first, then by deadline
  const events = await Event.find(filter).sort({ featured: -1, deadline: 1 }).limit(limit);
  res.json(events);
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  res.json(event);
});

const createEvent = asyncHandler(async (req, res) => {
  const b = req.body || {};

  if (!b.title || !b.category || !b.organizer || !b.applyLink || !b.deadline) {
    res.status(400);
    throw new Error("title, category, organizer, applyLink and deadline are required");
  }
  if (!/^https?:\/\//i.test(String(b.applyLink))) {
    res.status(400);
    throw new Error("applyLink must start with http:// or https://");
  }

  const deadline = new Date(b.deadline);
  if (Number.isNaN(deadline.getTime()) || deadline.getTime() <= Date.now()) {
    res.status(400);
    throw new Error("deadline must be a valid future date");
  }

  const daysLeft = (deadline.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
  const modes = ["Online", "Offline", "Hybrid"];

  try {
    const event = await Event.create({
      title: String(b.title).trim(),
      category: b.category,
      organizer: String(b.organizer).trim(),
      prize: b.prize ? String(b.prize).trim() : undefined,
      mode: modes.includes(b.mode) ? b.mode : undefined,
      eligibility: b.eligibility ? String(b.eligibility).trim() : undefined,
      description: b.description ? String(b.description).trim() : undefined,
      perk: b.perk ? String(b.perk).trim() : "",
      featured: Boolean(b.featured),
      applyLink: String(b.applyLink).trim(),
      deadline,
      urgencyScore: Math.max(5, Math.min(95, Math.round(100 - daysLeft * 3))),
      source: "manual",
      externalId: "manual-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(400);
    throw err;
  }
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  res.json(event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  res.json({ message: "Event removed" });
});

const triggerSync = asyncHandler(async (req, res) => {
  const result = await syncEvents();
  res.json({ message: "Sync complete", ...result });
});

const getCategoryCounts = asyncHandler(async (req, res) => {
  const counts = await Event.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  const result = {};
  counts.forEach((c) => {
    result[c._id] = c.count;
  });

  res.json(result);
});

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent, triggerSync, getCategoryCounts };