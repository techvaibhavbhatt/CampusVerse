const asyncHandler = require("express-async-handler");
const User = require("../models/User");

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("bookmarks");

  const usersAboveCount = await User.countDocuments({ xp: { $gt: user.xp } });
  const rank = usersAboveCount + 1;

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    college: user.college,
    xp: user.xp,
    streak: user.streak,
    bookmarks: user.bookmarks,
    rank,
  });
});

const toggleBookmark = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const eventId = req.params.eventId;

  const alreadySaved = user.bookmarks.some((id) => id.toString() === eventId);

  if (alreadySaved) {
    user.bookmarks = user.bookmarks.filter((id) => id.toString() !== eventId);
  } else {
    user.bookmarks.push(eventId);
  }

  await user.save();
  res.json({ bookmarks: user.bookmarks });
});

const checkIn = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const now = new Date();
  const last = user.lastCheckIn ? new Date(user.lastCheckIn) : null;

  const isSameDay = last && last.toDateString() === now.toDateString();

  if (isSameDay) {
    return res.json({ message: "Already checked in today", xp: user.xp, streak: user.streak });
  }

  const isYesterday = (() => {
    if (!last) return false;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return last.toDateString() === yesterday.toDateString();
  })();

  user.streak = isYesterday ? user.streak + 1 : 1;
  user.xp += 10;
  user.lastCheckIn = new Date();
  await user.save();

  res.json({ message: "Checked in!", xp: user.xp, streak: user.streak });
});

const getLeaderboard = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort({ xp: -1 }).limit(10).select("name college xp");
  res.json(users);
});

module.exports = { getProfile, toggleBookmark, checkIn, getLeaderboard };