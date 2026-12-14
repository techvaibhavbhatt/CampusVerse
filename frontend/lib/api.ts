const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export type ApiEvent = {
  _id: string;
  title: string;
  category: string;
  organizer: string;
  prize?: string;
  mode?: string;
  deadline?: string;
  urgencyScore: number;
  registeredCount?: number;
  applyLink?: string;
  description?: string;
  eligibility?: string;
  venue?: string;
  teamSize?: string;
  source?: string;
  featured?: boolean;
  perk?: string;
};

export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  college?: string;
  xp: number;
  token: string;
  bookmarks?: string[];
};

// ---------- Events ----------

export async function getEvents(category?: string, search?: string): Promise<ApiEvent[]> {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (search) params.set("search", search);
  const query = params.toString();

  const res = await fetch(`${API_BASE_URL}/events${query ? `?${query}` : ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch events");
  return res.json();
}

export async function getEventById(id: string): Promise<ApiEvent> {
  const res = await fetch(`${API_BASE_URL}/events/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch event");
  return res.json();
}

export function formatDeadline(deadline?: string): string {
  if (!deadline) return "No deadline";
  const diffMs = new Date(deadline).getTime() - Date.now();
  if (diffMs <= 0) return "Closed";
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days >= 1) return `${days} day${days > 1 ? "s" : ""} left`;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  return `Starts in ${hours}h`;
}

// ---------- Auth ----------

export async function registerUser(name: string, email: string, password: string, college?: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, college }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Registration failed");
  return data;
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
}

// ---------- User / Bookmarks ----------

export async function getProfile(token: string) {
  const res = await fetch(`${API_BASE_URL}/users/profile`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export async function checkIn(token: string) {
  const res = await fetch(`${API_BASE_URL}/users/checkin`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to check in");
  return res.json();
}

export type LeaderboardUser = { _id: string; name: string; college?: string; xp: number };

export async function getLeaderboard(): Promise<LeaderboardUser[]> {
  const res = await fetch(`${API_BASE_URL}/users/leaderboard`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch leaderboard");
  return res.json();
}

export async function toggleBookmark(token: string, eventId: string) {
  const res = await fetch(`${API_BASE_URL}/users/bookmarks/${eventId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to toggle bookmark");
  return res.json();
}

// ---------- Newsletter ----------

export async function subscribeNewsletter(email: string) {
  const res = await fetch(`${API_BASE_URL}/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Subscription failed");
  return data;
}
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const res = await fetch(`${API_BASE_URL}/events/counts`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch category counts");
  return res.json();
}

export type SiteStats = {
  users: number;
  events: number;
  hackathon: { _id: string; title: string; prize: string; organizer?: string } | null;
  closingSoon: { _id: string; title: string; deadline: string; category: string } | null;
};

export async function getStats(): Promise<SiteStats> {
  const res = await fetch(API_BASE_URL + "/stats", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

// Some sources (job boards) do not publish a deadline, so we only assume one.
// For those we show "Open now" instead of a made-up countdown.
const ASSUMED_DEADLINE_SOURCES = ["adzuna", "greenhouse", "remotive", "remoteok"];

export function deadlineLabel(e: { deadline?: string; source?: string }): string {
  if (e.source && ASSUMED_DEADLINE_SOURCES.includes(e.source)) return "Open now";
  if (!e.deadline) return "See official page";
  return formatDeadline(e.deadline);
}

export type NewOpportunity = {
  title: string;
  category: string;
  organizer: string;
  applyLink: string;
  deadline: string;
  prize?: string;
  mode?: string;
  eligibility?: string;
  description?: string;
  perk?: string;
  featured?: boolean;
};

export async function createOpportunity(token: string, payload: NewOpportunity): Promise<ApiEvent> {
  const res = await fetch(API_BASE_URL + "/events", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Could not add opportunity");
  return data;
}

