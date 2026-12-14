// Fetches upcoming coding contests from Codeforces' official public API.
// No API key required.

async function fetchCodeforces() {
  const res = await fetch("https://codeforces.com/api/contest.list?gym=false");

  if (!res.ok) {
    throw new Error("Codeforces fetch failed: " + res.status);
  }

  const data = await res.json();
  if (data.status !== "OK") {
    throw new Error("Codeforces API returned an error");
  }

  const upcoming = data.result
    .filter((c) => c.phase === "BEFORE")
    .sort((a, b) => a.startTimeSeconds - b.startTimeSeconds)
    .slice(0, 10);

  return upcoming.map((c) => {
    const start = new Date(c.startTimeSeconds * 1000);
    const hours = Math.round((c.durationSeconds / 3600) * 10) / 10;
    const daysLeft = (start.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
    const startText = start.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    return {
      externalId: "codeforces-" + c.id,
      source: "codeforces",
      title: c.name,
      category: "Coding",
      organizer: "Codeforces",
      prize: "Rating points",
      mode: "Online",
      eligibility: "Open to all. A free Codeforces account is needed to register",
      deadline: start,
      description: c.name + ". Starts " + startText + " IST, lasts " + hours + " hours.",
      applyLink: "https://codeforces.com/contests/" + c.id,
      registeredCount: 0,
      urgencyScore: Math.max(10, Math.min(95, Math.round(100 - daysLeft * 10))),
    };
  });
}

module.exports = fetchCodeforces;