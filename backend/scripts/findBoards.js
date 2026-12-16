// Finds which companies publish their openings on Greenhouse, Lever or Ashby.
// Run from the backend folder:  node scripts/findBoards.js
// It tries several name variants per company and prints lines you can paste
// straight into services/fetchGreenhouse.js

const { isSdeRole, isInternTitle, isIndiaLocation, isRemoteForIndia } = require("../services/roleFilters");

const COMPANIES = [
  "Razorpay", "Postman", "Groww", "Zerodha", "CRED", "PhonePe", "Swiggy", "Zomato",
  "Meesho", "Flipkart", "Paytm", "Freshworks", "Zoho", "BrowserStack", "CleverTap",
  "ThoughtSpot", "Sprinklr", "Innovaccer", "Juspay", "ShareChat", "Hasura", "Zeotap",
  "Druva", "Whatfix", "MoEngage", "Dream Sports", "Udaan", "ClearTax", "Slice", "Jar",
  "Navi", "Pocket FM", "Rapido", "Ola", "Uber", "Atlassian", "Salesforce", "Adobe",
  "Intuit", "Nutanix", "Walmart", "Stripe", "Cloudflare", "Databricks", "MongoDB",
  "Elastic", "Twilio", "Datadog", "GitLab", "HashiCorp", "Confluent", "Snowflake",
  "Okta", "Zscaler", "Lenskart", "Nykaa", "Urban Company", "Licious", "BharatPe",
  "Khatabook", "Cars24", "Spinny", "Unacademy", "upGrad", "PhysicsWallah", "Scaler",
  "Amazon", "Google", "Microsoft", "Notion", "Figma", "Canva", "Airbnb", "Spotify",
];

function variants(name) {
  const base = name.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const joined = base.replace(/\s+/g, "");
  const dashed = base.replace(/\s+/g, "-");
  return Array.from(new Set([joined, dashed, joined + "inc", joined + "hq", joined + "india"]));
}

const ATS = [
  {
    name: "greenhouse",
    url: (t) => "https://boards-api.greenhouse.io/v1/boards/" + t + "/jobs",
    read: (d) =>
      d && Array.isArray(d.jobs)
        ? d.jobs.map((j) => ({ title: j.title, location: (j.location && j.location.name) || "" }))
        : null,
  },
  {
    name: "lever",
    url: (t) => "https://api.lever.co/v0/postings/" + t + "?mode=json",
    read: (d) =>
      Array.isArray(d)
        ? d.map((j) => ({ title: j.text, location: (j.categories && j.categories.location) || "" }))
        : null,
  },
  {
    name: "ashby",
    url: (t) => "https://api.ashbyhq.com/posting-api/job-board/" + t,
    read: (d) =>
      d && Array.isArray(d.jobs)
        ? d.jobs.map((j) => ({ title: j.title, location: (j.location || "") + (j.isRemote ? " Remote" : "") }))
        : null,
  },
];

async function getJson(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function check(company, ats, token) {
  const jobs = ats.read(await getJson(ats.url(token)));
  if (!jobs || jobs.length === 0) return null;

  const india = jobs.filter((j) => isIndiaLocation(j.location) || isRemoteForIndia(j.location));
  const sde = india.filter((j) => isSdeRole(j.title));
  const interns = sde.filter((j) => isInternTitle(j.title));
  return {
    company,
    ats: ats.name,
    token,
    total: jobs.length,
    sde: sde.length,
    interns: interns.length,
    sample: sde.slice(0, 2).map((j) => j.title),
  };
}

async function runPool(tasks, limit) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < tasks.length) {
      const i = index++;
      results[i] = await tasks[i]();
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

async function main() {
  const tasks = [];
  for (const company of COMPANIES) {
    for (const ats of ATS) {
      for (const token of variants(company)) {
        tasks.push(() => check(company, ats, token));
      }
    }
  }
  console.log("Checking " + tasks.length + " possible boards, this takes 1 to 2 minutes...");

  const results = (await runPool(tasks, 10)).filter(Boolean);

  const byCompany = new Map();
  results.forEach((r) => {
    if (!byCompany.has(r.company)) byCompany.set(r.company, []);
    byCompany.get(r.company).push(r);
  });

  console.log("\n=== FOUND ===");
  for (const company of COMPANIES) {
    (byCompany.get(company) || []).forEach((h) => {
      console.log(
        company + " | " + h.ats + " | " + h.token + " | " + h.total + " jobs | " +
          h.sde + " SDE in India | " + h.interns + " interns" +
          (h.sample.length ? " | e.g. " + h.sample.join(" / ") : "")
      );
    });
  }

  console.log("\n=== NO PUBLIC BOARD FOUND ===");
  console.log(COMPANIES.filter((c) => !byCompany.has(c)).join(", "));

  console.log("\n=== PASTE INTO services/fetchGreenhouse.js ===");
  for (const atsName of ["greenhouse", "lever", "ashby"]) {
    const hits = results.filter((r) => r.ats === atsName);
    console.log("\n// " + atsName.toUpperCase() + "_BOARDS");
    hits.forEach((h) => {
      console.log('  { name: "' + h.company + '", token: "' + h.token + '" }, // ' + h.sde + " SDE in India");
    });
  }
}

main();