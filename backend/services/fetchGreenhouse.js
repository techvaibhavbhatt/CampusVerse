// Reads openings straight from company career boards that run on Greenhouse
// or Lever (both publish a public JSON feed for exactly this use). Only
// software roles located in India are kept. Titles with "intern" become
// Internships, the rest become Jobs.
//
// A company's board token cannot be guessed with certainty, so every run
// prints one line per company. To add a company, put one line in the lists
// below. The token is the last part of its careers URL:
//   boards.greenhouse.io/<token>   or   jobs.lever.co/<token>

const { isSdeRole, isInternTitle, isIndiaLocation, isRemoteForIndia } = require("./roleFilters");

const MAX_JOBS_PER_COMPANY = 15;

const GREENHOUSE_BOARDS = [
  { name: "Razorpay", token: "razorpaysoftwareprivatelimited" },
  { name: "Razorpay", token: "razorpay" },
  { name: "Postman", token: "postman" },
  { name: "Groww", token: "groww" },
  { name: "BrowserStack", token: "browserstack" },
  { name: "CleverTap", token: "clevertap" },
  { name: "ThoughtSpot", token: "thoughtspot" },
  { name: "Sprinklr", token: "sprinklr" },
  { name: "Innovaccer", token: "innovaccer" },
  { name: "Juspay", token: "juspay" },
  { name: "ShareChat", token: "sharechat" },
  { name: "Hasura", token: "hasura" },
  { name: "Zeotap", token: "zeotap" },
  { name: "Druva", token: "druva" },
  { name: "Whatfix", token: "whatfix" },
  { name: "MoEngage", token: "moengage" },
  { name: "Freshworks", token: "freshworks" },
  { name: "Meesho", token: "meesho" },
  { name: "Swiggy", token: "swiggy" },
  { name: "Zomato", token: "zomato" },
  { name: "Cloudflare", token: "cloudflare" },
  { name: "Stripe", token: "stripe" },
  { name: "Airbnb", token: "airbnb" },
  { name: "Dropbox", token: "dropbox" },
  { name: "Pinterest", token: "pinterest" },
  { name: "Reddit", token: "reddit" },
  { name: "Discord", token: "discord" },
  { name: "Figma", token: "figma" },
  { name: "Twilio", token: "twilio" },
  { name: "Datadog", token: "datadog" },
  { name: "MongoDB", token: "mongodb" },
  { name: "Elastic", token: "elastic" },
  { name: "Coinbase", token: "coinbase" },
  { name: "GitLab", token: "gitlab" },
  { name: "Asana", token: "asana" },
  { name: "Databricks", token: "databricks" },
  { name: "Okta", token: "okta" },
  { name: "Samsara", token: "samsara" },
  { name: "Robinhood", token: "robinhood" },
  { name: "Lyft", token: "lyft" },
  { name: "Instacart", token: "instacart" },
  { name: "Plaid", token: "plaid" },
  { name: "Brex", token: "brex" },
  { name: "Rubrik", token: "rubrik" },
];

const LEVER_BOARDS = [
  { name: "CRED", token: "cred" },
  { name: "PhonePe", token: "phonepe" },
  { name: "Dream Sports", token: "dreamsports" },
  { name: "Udaan", token: "udaan" },
  { name: "ClearTax", token: "cleartax" },
  { name: "MPL", token: "mpl" },
  { name: "Spotify", token: "spotify" },
  { name: "Palantir", token: "palantir" },
];

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  return { ok: res.ok, status: res.status, data: res.ok ? await res.json() : null };
}

function assumedDeadline() {
  // Career boards do not publish a deadline. The site shows "Open now" for these.
  return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
}

function makeItem({ id, title, company, location, url }) {
  const intern = isInternTitle(title);
  const place = location || "India";
  const remote = place.toLowerCase().includes("remote");
  const category = intern
    ? remote ? "Remote Internship" : "Internship"
    : remote ? "Remote Job" : "Job";
  return {
    externalId: id,
    source: "greenhouse",
    title,
    category,
    organizer: company,
    prize: intern ? "Stipend not disclosed" : "Salary not disclosed",
    mode: remote ? "Online" : "Offline",
    venue: place,
    eligibility: "Official careers page listing at a product company",
    deadline: assumedDeadline(),
    description:
      company + " is hiring for " + title + " (" + place + "). Open the official careers page for the full description and requirements.",
    applyLink: url,
    registeredCount: 0,
    urgencyScore: intern ? 45 : 30,
    featured: intern,
    perk: "Product company",
  };
}

function selectRoles(list) {
  const matched = list.filter(
    (j) => isSdeRole(j.title) && (isIndiaLocation(j.location) || isRemoteForIndia(j.location))
  );
  const interns = matched.filter((j) => isInternTitle(j.title));
  const regular = matched.filter((j) => !isInternTitle(j.title)).slice(0, MAX_JOBS_PER_COMPANY);
  return { interns, all: [...interns, ...regular], total: matched.length };
}

async function fetchGreenhouseBoard({ name, token }) {
  try {
    const { ok, status, data } = await getJson(
      "https://boards-api.greenhouse.io/v1/boards/" + token + "/jobs"
    );
    if (!ok) {
      console.log("[jobs] " + name + " (" + token + "): board not found, HTTP " + status);
      return [];
    }
    const jobs = data.jobs || [];
    const list = jobs.map((j) => ({
      id: "greenhouse-" + token + "-" + j.id,
      title: j.title,
      location: (j.location && j.location.name) || "",
      url: j.absolute_url,
    }));
    const picked = selectRoles(list);
    console.log(
      "[jobs] " + name + " (" + token + "): " + jobs.length + " openings, " +
        picked.total + " SDE roles in India, " + picked.interns.length + " internships"
    );
    return picked.all.map((j) => makeItem({ ...j, company: name }));
  } catch (err) {
    console.log("[jobs] " + name + " (" + token + "): request failed, " + err.message);
    return [];
  }
}

async function fetchLeverBoard({ name, token }) {
  try {
    const { ok, status, data } = await getJson(
      "https://api.lever.co/v0/postings/" + token + "?mode=json"
    );
    if (!ok) {
      console.log("[jobs] " + name + " (" + token + "): board not found, HTTP " + status);
      return [];
    }
    const jobs = Array.isArray(data) ? data : [];
    const list = jobs.map((j) => ({
      id: "lever-" + token + "-" + j.id,
      title: j.text,
      location: (j.categories && j.categories.location) || "",
      url: j.hostedUrl,
    }));
    const picked = selectRoles(list);
    console.log(
      "[jobs] " + name + " (" + token + "): " + jobs.length + " openings, " +
        picked.total + " SDE roles in India, " + picked.interns.length + " internships"
    );
    return picked.all.map((j) => makeItem({ ...j, company: name }));
  } catch (err) {
    console.log("[jobs] " + name + " (" + token + "): request failed, " + err.message);
    return [];
  }
}

async function fetchGreenhouse() {
  const [fromGreenhouse, fromLever] = await Promise.all([
    Promise.all(GREENHOUSE_BOARDS.map(fetchGreenhouseBoard)),
    Promise.all(LEVER_BOARDS.map(fetchLeverBoard)),
  ]);
  return [...fromGreenhouse.flat(), ...fromLever.flat()];
}

module.exports = fetchGreenhouse;