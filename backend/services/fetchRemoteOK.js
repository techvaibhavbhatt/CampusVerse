// Fetches live remote job/internship listings from RemoteOK's public JSON API.
// Filtered to genuine tech/software roles only — RemoteOK's feed includes a lot
// of unrelated gigs (delivery, sales, freelance work) that we don't want to show.

const TECH_KEYWORDS = [
  "software", "developer", "engineer", "sde", "programmer",
  "frontend", "backend", "full stack", "fullstack", "web developer",
  "data scientist", "data analyst", "machine learning", "ml engineer",
  "devops", "cloud engineer", "mobile developer", "android developer",
  "ios developer", "qa engineer", "test engineer", "react", "node",
  "python", "java developer", "javascript",
];

function isTechRole(title) {
  const t = (title || "").toLowerCase();
  return TECH_KEYWORDS.some((keyword) => t.includes(keyword));
}

async function fetchRemoteOK() {
  const res = await fetch("https://remoteok.com/api", {
    headers: { "User-Agent": "CampusVerse-Student-Project (contact: student@example.com)" },
  });

  if (!res.ok) {
    throw new Error(`RemoteOK fetch failed: ${res.status}`);
  }

  const data = await res.json();
  const jobs = Array.isArray(data) ? data.slice(1) : [];

  return jobs
    .filter((j) => isTechRole(j.position || j.title))
    .slice(0, 15)
    .map((j) => {
      const salary = j.salary_min ? `$${Math.round(j.salary_min / 1000)}k+` : "Not disclosed";
      const description = (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300);

      return {
        externalId: `remoteok-${j.id}`,
        source: "remoteok",
        title: j.position || j.title || "Remote opportunity",
        category: "Internship",
        organizer: j.company || "Unknown company",
        prize: salary,
        mode: "Online",
        eligibility: "Remote — open to applicants in India",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        description,
        applyLink: j.url,
        registeredCount: 0,
        urgencyScore: 40,
      };
    });
}

module.exports = fetchRemoteOK;