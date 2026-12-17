const Event = require("../models/Event");
const fetchDevpostHackathons = require("./fetchDevpost");
const fetchCodeforces = require("./fetchCodeforces");
const { fetchCodeChef, fetchLeetCode } = require("./fetchContests");
const fetchAdzuna = require("./fetchAdzuna");
const fetchGreenhouse = require("./fetchGreenhouse");
const fetchRemotive = require("./fetchRemotive");
const fetchScholarships = require("./fetchScholarships");
const fetchCompanyPages = require("./fetchCompanyPages");

const SOURCES = [
  { name: "devpost", run: fetchDevpostHackathons },
  { name: "codeforces", run: fetchCodeforces },
  { name: "codechef", run: fetchCodeChef },
  { name: "leetcode", run: fetchLeetCode },
  { name: "adzuna", run: fetchAdzuna },
  { name: "greenhouse", run: fetchGreenhouse },
  { name: "remotive", run: fetchRemotive },
  { name: "curated", run: async () => [...(await fetchScholarships()), ...(await fetchCompanyPages())] },
];

// Sources we no longer use. Their leftover events get cleaned out.
const RETIRED_SOURCES = ["remoteok"];

function clean(item) {
  return Object.fromEntries(Object.entries(item).filter(([, v]) => v !== undefined));
}

async function syncEvents() {
  console.log("[sync] Starting event sync...");

  const results = await Promise.allSettled(SOURCES.map((s) => s.run()));

  const byId = new Map();
  const okSources = [];

  results.forEach((r, i) => {
    const name = SOURCES[i].name;

    if (r.status === "rejected") {
      console.error("[sync] " + name + " failed: " + (r.reason && r.reason.message ? r.reason.message : r.reason));
      return;
    }
    if (r.value === null) {
      console.log("[sync] " + name + ": skipped, saved data is still fresh");
      return;
    }
    if (r.value.length === 0) {
      // An empty answer is more likely a network problem than "everything
      // closed", so we keep what is already saved.
      console.log("[sync] " + name + ": 0 items, keeping what is already saved");
      return;
    }

    okSources.push(name);
    r.value.forEach((item) => {
      if (item.externalId) byId.set(item.externalId, clean(item));
    });
    console.log("[sync] " + name + ": " + r.value.length + " items");
  });

  const items = Array.from(byId.values());

  // Update in place (matched by externalId) so an event keeps the same _id
  // across syncs. That keeps users' bookmarks alive.
  if (items.length) {
    try {
      const ops = items.map((item) => ({
        updateOne: {
          filter: { externalId: item.externalId },
          update: { $set: item },
          upsert: true,
        },
      }));
      await Event.bulkWrite(ops, { ordered: false });
    } catch (err) {
      console.error("[sync] Some events failed to save: " + err.message);
    }
  }

  // Remove events that disappeared from a source that answered properly.
  // For job boards this is the real "position closed" signal.
  const stale = await Event.deleteMany({
    source: { $in: okSources },
    externalId: { $nin: Array.from(byId.keys()) },
  });
  const retired = await Event.deleteMany({ source: { $in: RETIRED_SOURCES } });
  const expired = await Event.deleteMany({ deadline: { $lt: new Date() } });

  const deleted = stale.deletedCount + retired.deletedCount + expired.deletedCount;
  console.log("[sync] Done: " + items.length + " events saved, " + deleted + " removed");

  return { upserted: items.length, deleted, fetched: items.length };
}

module.exports = syncEvents;