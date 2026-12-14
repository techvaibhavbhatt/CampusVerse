const express = require("express");
const router = express.Router();
const { getProfile, toggleBookmark, checkIn, getLeaderboard } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.get("/profile", protect, getProfile);
router.post("/bookmarks/:eventId", protect, toggleBookmark);
router.post("/checkin", protect, checkIn);
router.get("/leaderboard", getLeaderboard);

module.exports = router;