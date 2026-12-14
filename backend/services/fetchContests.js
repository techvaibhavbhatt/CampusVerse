// CodeChef and LeetCode upcoming contests. Both use the endpoints their own
// websites use. These are not officially documented, so if one stops
// working the sync log will say so and the other sources are not affected.

function toItem({ id, title, start, durationMinutes, organizer, link, prize }) {
  const daysLeft = (start.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
  const hours = Math.round((durationMinutes / 60) * 10) / 10;
  const startText = start.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return {
    externalId: id,
    source: organizer === "CodeChef" ? "codechef" : "leetcode",
    title,
    category: "Coding",
    organizer,
    prize,
    mode: "Online",
    eligibility: "Open to all. A free " + organizer + " account is needed",
    deadline: start,
    description: title + ". Starts " + startText + " IST, lasts " + hours + " hours.",
    applyLink: link,
    registeredCount: 0,
    urgencyScore: Math.max(10, Math.min(95, Math.round(100 - daysLeft * 10))),
  };
}

async function fetchCodeChef() {
  const res = await fetch(
    "https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all",
    {
      headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 CampusVerse" },
      signal: AbortSignal.timeout(15000),
    }
  );
  if (!res.ok) throw new Error("CodeChef fetch failed: " + res.status);

  const data = await res.json();
  const future = data.future_contests || [];

  return future
    .map((c) => {
      const start = new Date(c.contest_start_date_iso || c.contest_start_date);
      return { c, start };
    })
    .filter(({ start }) => !Number.isNaN(start.getTime()) && start.getTime() > Date.now())
    .slice(0, 6)
    .map(({ c, start }) =>
      toItem({
        id: "codechef-" + c.contest_code,
        title: c.contest_name,
        start,
        durationMinutes: Number(c.contest_duration) || 150,
        organizer: "CodeChef",
        link: "https://www.codechef.com/" + c.contest_code,
        prize: "Rating points",
      })
    );
}

async function fetchLeetCode() {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/contest/",
      "User-Agent": "Mozilla/5.0 CampusVerse",
    },
    body: JSON.stringify({
      query: "query { topTwoContests { title titleSlug startTime duration } }",
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error("LeetCode fetch failed: " + res.status);

  const data = await res.json();
  const contests = (data.data && data.data.topTwoContests) || [];

  return contests
    .filter((c) => c.startTime * 1000 > Date.now())
    .map((c) =>
      toItem({
        id: "leetcode-" + c.titleSlug,
        title: c.title,
        start: new Date(c.startTime * 1000),
        durationMinutes: Math.round((Number(c.duration) || 5400) / 60),
        organizer: "LeetCode",
        link: "https://leetcode.com/contest/" + c.titleSlug,
        prize: "Rating and global rank",
      })
    );
}

module.exports = { fetchCodeChef, fetchLeetCode };