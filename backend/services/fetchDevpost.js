// All open Devpost hackathons. Ones that mention hiring or are hosted by a
// product company are featured, AI ones get an "AI hackathon" chip.

const { isProductCompany } = require("./roleFilters");

const HIRING = /\b(internships?|hiring|jobs?|ppo|pre-placement|placement|recruit\w*)\b/i;
const AI = /\b(ai|genai|llms?|machine learning|agentic|gemini|openai)\b/i;

function cleanText(value) {
  return String(value || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function parsePrize(raw) {
  const text = cleanText(raw);
  const digits = text.replace(/[^0-9]/g, "");
  if (!digits || Number(digits) === 0) return "See official page";
  return text;
}

const UNIT_MS = {
  minute: 60 * 1000,
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
};

function parseDeadline(h) {
  const dates = cleanText(h.submission_period_dates);
  if (dates) {
    const parts = dates.split(/\s[-\u2013]\s/);
    let end = parts[parts.length - 1];
    if (!/[A-Za-z]/.test(end) && parts.length > 1) {
      end = parts[0].split(" ")[0] + " " + end;
    }
    const parsed = new Date(end + " 23:59:59");
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const left = h.time_left_to_submission;
  if (typeof left === "number") return new Date(Date.now() + left * 1000);
  const match = cleanText(left).match(/(\d+)\s*(minute|hour|day|week|month)/i);
  if (match) return new Date(Date.now() + Number(match[1]) * UNIT_MS[match[2].toLowerCase()]);
  return null;
}

async function fetchPage(page) {
  try {
    const res = await fetch(
      "https://devpost.com/api/hackathons?status[]=open&order_by=recently-added&page=" + page,
      { headers: { Accept: "application/json", "User-Agent": "CampusVerse-Student-Project" } }
    );
    if (!res.ok) {
      console.log("[devpost] page " + page + " failed, HTTP " + res.status);
      return [];
    }
    const data = await res.json();
    return data.hackathons || [];
  } catch (err) {
    console.log("[devpost] page " + page + " failed, " + err.message);
    return [];
  }
}

async function fetchDevpostHackathons() {
  const pages = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(fetchPage));
  const seen = new Set();
  const results = [];

  for (const h of pages.flat()) {
    if (!h || seen.has(h.id)) continue;
    seen.add(h.id);

    const deadline = parseDeadline(h);
    if (!deadline || deadline.getTime() <= Date.now()) continue;

    const location = cleanText(h.displayed_location && h.displayed_location.location);
    const lower = location.toLowerCase();
    const isOnline = !location || lower.includes("online");
    const isIndia = lower.includes("india");
    const daysLeft = (deadline.getTime() - Date.now()) / (24 * 60 * 60 * 1000);

    const text = cleanText(h.title) + " " + cleanText(h.tagline);
    const hiring = HIRING.test(text);
    const product = isProductCompany(h.organization_name);
    let perk = "";
    if (hiring) perk = "Hiring or internship mentioned";
    else if (product) perk = "Hosted by a product company";
    else if (AI.test(text)) perk = "AI hackathon";

    results.push({
      externalId: "devpost-" + h.id,
      source: "devpost",
      title: cleanText(h.title),
      category: "Hackathon",
      organizer: cleanText(h.organization_name) || "Devpost",
      prize: parsePrize(h.prize_amount),
      mode: isOnline ? "Online" : "Offline",
      venue: location || "Online",
      eligibility: isIndia
        ? "Open to students in India"
        : isOnline
        ? "Online, open worldwide. Check the official page"
        : "In-person event in " + location + ". Check the official page",
      deadline,
      description: cleanText(h.tagline) || cleanText(h.title),
      applyLink: h.url || "https://devpost.com/hackathons",
      registeredCount: Number(h.registrations_count) || 0,
      urgencyScore: Math.max(5, Math.min(95, Math.round(100 - daysLeft * 3))),
      featured: hiring || product,
      perk,
    });
  }
  return results;
}

module.exports = fetchDevpostHackathons;