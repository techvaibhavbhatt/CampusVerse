// Adzuna India. Internships: SDE and AI roles at any company, product
// companies featured first. Jobs: SDE roles at product companies only.

const { isProductCompany, isSdeRole, isInternTitle } = require("./roleFilters");

async function fetchPage(appId, appKey, page, query) {
  const url =
    "https://api.adzuna.com/v1/api/jobs/in/search/" + page +
    "?app_id=" + appId + "&app_key=" + appKey +
    "&results_per_page=50&sort_by=date&content-type=application/json&" + query;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) {
      console.log("[adzuna] page " + page + " failed, HTTP " + res.status);
      return [];
    }
    return (await res.json()).results || [];
  } catch (err) {
    console.log("[adzuna] page " + page + " failed, " + err.message);
    return [];
  }
}

function salaryText(j) {
  if (!j.salary_min) return "Not disclosed";
  const low = Math.round(j.salary_min / 1000);
  const high = j.salary_max ? Math.round(j.salary_max / 1000) : null;
  return "Rs " + low + "k" + (high ? " to Rs " + high + "k" : "+");
}

function toItem(j, category) {
  const company = (j.company && j.company.display_name) || "Company not listed";
  const product = isProductCompany(company);
  return {
    externalId: "adzuna-" + j.id,
    source: "adzuna",
    title: j.title,
    category,
    organizer: company,
    prize: salaryText(j),
    mode: "Online",
    venue: (j.location && j.location.display_name) || "India",
    eligibility: "See listing for requirements",
    deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    description: String(j.description || "").slice(0, 300),
    applyLink: j.redirect_url,
    registeredCount: 0,
    urgencyScore: product ? 50 : 30,
    featured: product,
    perk: product ? "Product company" : "",
  };
}

async function fetchAdzuna() {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) throw new Error("ADZUNA_APP_ID or ADZUNA_APP_KEY missing in .env");

  const internQuery = "what_or=intern%20internship%20trainee";
  const jobQuery = "what_or=software%20engineer%20developer%20sde";

  const [internPages, jobPages] = await Promise.all([
    Promise.all([1, 2, 3, 4, 5].map((p) => fetchPage(appId, appKey, p, internQuery))),
    Promise.all([1, 2, 3].map((p) => fetchPage(appId, appKey, p, jobQuery))),
  ]);

  const interns = internPages
    .flat()
    .filter((j) => isSdeRole(j.title) && isInternTitle(j.title))
    .map((j) => toItem(j, "Internship"));

  const jobs = jobPages
    .flat()
    .filter((j) => isSdeRole(j.title) && !isInternTitle(j.title) && isProductCompany(j.company && j.company.display_name))
    .slice(0, 40)
    .map((j) => toItem(j, "Job"));

  console.log("[adzuna] kept " + interns.length + " internships and " + jobs.length + " jobs");
  return [...interns, ...jobs];
}

module.exports = fetchAdzuna;