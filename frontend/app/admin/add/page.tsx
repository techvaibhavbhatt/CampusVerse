"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createOpportunity } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

const CATEGORIES = [
  "Hackathon",
  "Internship",
  "Job",
  "Remote Internship",
  "Remote Job",
  "Scholarship",
  "Coding",
];

const EMPTY = {
  title: "",
  category: "Internship",
  organizer: "",
  applyLink: "",
  deadline: "",
  prize: "",
  mode: "",
  eligibility: "",
  description: "",
  perk: "",
  featured: false,
};

export default function AddOpportunityPage() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState("");

  function set<K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setAddedId("");

    const user = getAuthUser();
    if (!user) {
      setError("Please log in first.");
      return;
    }

    setLoading(true);
    try {
      const created = await createOpportunity(user.token, {
        title: form.title,
        category: form.category,
        organizer: form.organizer,
        applyLink: form.applyLink,
        // end of the chosen day in your local time
        deadline: new Date(form.deadline + "T23:59:59").toISOString(),
        prize: form.prize || undefined,
        mode: form.mode || undefined,
        eligibility: form.eligibility || undefined,
        description: form.description || undefined,
        perk: form.perk || undefined,
        featured: form.featured,
      });
      setAddedId(created._id);
      setForm(EMPTY);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full px-4 py-3 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-white/5 text-sm outline-none focus:border-[#6366F1] transition-colors";
  const label = "block text-xs font-semibold text-black/60 dark:text-white/60 mb-1.5";

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={true} />

        <div className="pt-28 pb-16 px-6 max-w-2xl mx-auto">
          <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-2">Add an opportunity</h1>
          <p className="text-sm text-black/50 dark:text-white/50 mb-8">
            Found a good internship or hackathon that is missing? Paste the official link and details. It goes live
            immediately and is removed automatically after the deadline.
          </p>

          {addedId && (
            <div role="status" className="mb-6 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-4 text-sm flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#10B981] shrink-0" aria-hidden="true" />
              <span>
                Added.{" "}
                <Link href={"/event/" + addedId} className="font-semibold text-[#6366F1]">
                  View it on the site
                </Link>
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className={label}>Title *</label>
              <input id="title" required className={input} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Software Engineering Intern, Summer 2027" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="organizer" className={label}>Company or organizer *</label>
                <input id="organizer" required className={input} value={form.organizer} onChange={(e) => set("organizer", e.target.value)} placeholder="Google" />
              </div>
              <div>
                <label htmlFor="category" className={label}>Category *</label>
                <select id="category" className={input} value={form.category} onChange={(e) => set("category", e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="applyLink" className={label}>Official apply link *</label>
              <input id="applyLink" required type="url" className={input} value={form.applyLink} onChange={(e) => set("applyLink", e.target.value)} placeholder="https://..." />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="deadline" className={label}>Last date to apply *</label>
                <input id="deadline" required type="date" className={input} value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </div>
              <div>
                <label htmlFor="mode" className={label}>Mode</label>
                <select id="mode" className={input} value={form.mode} onChange={(e) => set("mode", e.target.value)}>
                  <option value="">Not sure</option>
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="prize" className={label}>Prize, stipend or salary</label>
              <input id="prize" className={input} value={form.prize} onChange={(e) => set("prize", e.target.value)} placeholder="Rs 80,000 per month" />
            </div>

            <div>
              <label htmlFor="eligibility" className={label}>Who can apply</label>
              <input id="eligibility" className={input} value={form.eligibility} onChange={(e) => set("eligibility", e.target.value)} placeholder="2027 and 2028 graduates, any branch" />
            </div>

            <div>
              <label htmlFor="description" className={label}>Short description</label>
              <textarea id="description" rows={4} className={input} value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>

            <div>
              <label htmlFor="perk" className={label}>Highlight chip (optional)</label>
              <input id="perk" className={input} value={form.perk} onChange={(e) => set("perk", e.target.value)} placeholder="PPO possible" />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
              Show this first in its category
            </label>

            {error && <p role="alert" className="text-xs text-[#EF4444]">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {loading ? "Adding..." : "Add opportunity"}
            </button>
          </form>
        </div>

        <Footer />
      </div>
    </div>
  );
}