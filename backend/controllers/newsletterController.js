const asyncHandler = require("express-async-handler");
const Subscriber = require("../models/Subscriber");

// @desc    Subscribe an email to the newsletter
// @route   POST /api/newsletter
const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    res.status(400);
    throw new Error("Email is required");
  }

  const exists = await Subscriber.findOne({ email });
  if (exists) {
    return res.json({ message: "You're already subscribed" });
  }

  await Subscriber.create({ email });
  res.status(201).json({ message: "Subscribed successfully" });
});

module.exports = { subscribe };
