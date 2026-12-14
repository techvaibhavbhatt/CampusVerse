const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Hackathon",
        "Internship",
        "Job",
        "Scholarship",
        "Coding",
        "Startup Internship",
        "Workshop",
        "Conference",
        "Startup Competition",
        "Remote Job",
        "Remote Internship",
      ],
    },
    organizer: { type: String, required: true },
    prize: { type: String },
    mode: { type: String, enum: ["Online", "Offline", "Hybrid"] },
    venue: { type: String },
    teamSize: { type: String },
    eligibility: { type: String },
    deadline: { type: Date },
    urgencyScore: { type: Number, default: 0 },
    opportunityScore: { type: Number, default: 0 },
    description: { type: String },
    registeredCount: { type: Number, default: 0 },
    applyLink: { type: String },
    externalId: { type: String, unique: true, sparse: true },
    source: {
      type: String,
      enum: [
        "manual",
        "devpost",
        "remoteok",
        "codeforces",
        "codechef",
        "leetcode",
        "adzuna",
        "greenhouse",
        "remotive",
        "curated",
      ],
      default: "manual",
    },
    featured: { type: Boolean, default: false },
    perk: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);