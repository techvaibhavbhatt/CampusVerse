// Remote roles from Remotive's free public API (software category). Remotive
// asks for sparing use, so the call is skipped if its data was saved in the
// last 6 hours.

const Event = require("../models/Event");
const { isInternTitle, isSdeRole } = require("./roleFilters");

function cleanHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

async function fetchRemotive() {
  const recent = await Event.findOne({
    source: "remotive",
    updatedAt: { $gte: new Date(Date.now() - 6 * 60 * 60 * 1000) },
  });
  if (recent) {
    console.log("[remotive] fetched recently, skipping this run");
    return null;
  }

  const res = await fetch("https://remotive.com/api/remote-jobs?category=software-dev&limit=400", {
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error("Remotive fetch failed: " + res.status);

  const jobs = (await res.json()).jobs || [];

  const open = jobs.filter((j) => {
    const loc = String(j.candidate_required_location || "").toLowerCase();
    return !loc || /worldwide|anywhere|global|india|asia|apac/.test(loc);
  });

  const toItem = (j, category) => ({
    externalId: "remotive-" + j.id,
    source: "remotive",
    title: j.title,
    category,
    organizer: j.company_name || "Remote company",
    prize: j.salary ? String(j.salary) : "Not disclosed",
    mode: "Online",
    venue: j.candidate_required_location || "Remote",
    eligibility: "Remote, open to: " + (j.candidate_required_location || "worldwide"),
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    description: cleanHtml(j.description).slice(0, 300),
    applyLink: j.url,
    registeredCount: 0,
    urgencyScore: 35,
    featured: category === "Remote Internship",
  });

  const interns = open
    .filter((j) => j.job_type === "internship" || isInternTitle(j.title))
    .map((j) => toItem(j, "Remote Internship"));

  const remoteJobs = open
    .filter((j) => j.job_type !== "internship" && !isInternTitle(j.title) && isSdeRole(j.title))
    .slice(0, 60)
    .map((j) => toItem(j, "Remote Job"));

  console.log("[remotive] " + interns.length + " remote internships, " + remoteJobs.length + " remote jobs");
  return [...interns, ...remoteJobs];
}

module.exports = fetchRemotive;