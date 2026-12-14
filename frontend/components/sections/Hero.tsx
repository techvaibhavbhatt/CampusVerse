"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { Search, ArrowRight, Flame, Trophy, Clock } from "lucide-react";
import { getStats, formatDeadline, type SiteStats } from "@/lib/api";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const },
  }),
};

export default function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [stats, setStats] = useState<SiteStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push("/search?q=" + encodeURIComponent(query.trim()));
    }
  }

  return (
    <section className="relative pt-40 pb-24 px-6 overflow-hidden">
      <div className="absolute top-24 -left-20 w-72 h-72 rounded-full bg-[#6366F1]/20 blur-3xl blob" aria-hidden="true" />
      <div className="absolute top-40 -right-10 w-80 h-80 rounded-full bg-[#06B6D4]/20 blur-3xl blob" style={{ animationDelay: "2s" }} aria-hidden="true" />

      <div className="relative max-w-5xl mx-auto text-center">
        <div className="h-9 mb-8">
          {stats && (
            <motion.div
              initial="hidden"
              animate="visible"
              custom={0}
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/5 text-xs font-medium"
            >
              <Flame size={13} className="text-[#F59E0B]" aria-hidden="true" />
              {stats.users} {stats.users === 1 ? "student has" : "students have"} joined · {stats.events} live opportunities
            </motion.div>
          )}
        </div>

        <motion.h1
          initial="hidden"
          animate="visible"
          custom={1}
          variants={fadeUp}
          className="cv-heading text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6"
        >
          Discover Every
          <br />
          <span className="bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-[#06B6D4] bg-clip-text text-transparent">
            Opportunity
          </span>{" "}
          Before Everyone Else
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="visible"
          custom={2}
          variants={fadeUp}
          className="text-lg text-black/60 dark:text-white/60 max-w-2xl mx-auto mb-10"
        >
          Hackathons, internships, jobs, scholarships and coding contests in one place.
          Fresh listings every few hours, each with the official apply link.
        </motion.p>

        <motion.form
          initial="hidden"
          animate="visible"
          custom={3}
          variants={fadeUp}
          onSubmit={handleSearch}
          className="max-w-xl mx-auto mb-8"
          role="search"
        >
          <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-white/5 shadow-xl shadow-black/5 transition-shadow focus-within:shadow-2xl focus-within:border-[#6366F1]/40">
            <Search size={18} className="text-black/40 dark:text-white/40 shrink-0" aria-hidden="true" />
            <label htmlFor="hero-search" className="sr-only">Search hackathons, internships, colleges, companies</label>
            <input
              id="hero-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hackathons, internships, colleges, companies..."
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-black/30 dark:placeholder:text-white/30"
            />
            <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F0F1A] dark:bg-white dark:text-[#0F0F1A] shrink-0 transition-transform active:scale-95">
              Search
            </button>
          </div>
        </motion.form>

        <motion.div
          initial="hidden"
          animate="visible"
          custom={4}
          variants={fadeUp}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/search?q=" className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-xl hover:shadow-[#6366F1]/30 hover:-translate-y-0.5 transition-all flex items-center gap-2">
            Explore Events <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/signup" className="px-6 py-3 rounded-full text-sm font-semibold border border-black/10 dark:border-white/20 hover:bg-black/[0.03] dark:hover:bg-white/5 hover:-translate-y-0.5 transition-all">
            Get Started
          </Link>
          <Link href="/signup" className="px-6 py-3 rounded-full text-sm font-semibold border border-black/10 dark:border-white/20 hover:bg-black/[0.03] dark:hover:bg-white/5 hover:-translate-y-0.5 transition-all">
            Join Community
          </Link>
        </motion.div>
      </div>

      {stats?.hackathon && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="hidden md:block absolute top-52 left-8 float-1"
        >
          <Link
            href={"/event/" + stats.hackathon._id}
            className="block glass bg-white/70 dark:bg-white/10 border border-black/10 dark:border-white/15 rounded-2xl px-4 py-3 shadow-lg w-56 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#10B981]">
              <Trophy size={13} aria-hidden="true" /> Prize pool
            </div>
            <div className="cv-heading font-bold text-lg mt-0.5">{stats.hackathon.prize}</div>
            <div className="text-[11px] text-black/50 dark:text-white/50 mt-1 truncate">{stats.hackathon.title}</div>
          </Link>
        </motion.div>
      )}

      {stats?.closingSoon && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="hidden md:block absolute top-80 right-10 float-2"
        >
          <Link
            href={"/event/" + stats.closingSoon._id}
            className="block glass bg-white/70 dark:bg-white/10 border border-black/10 dark:border-white/15 rounded-2xl px-4 py-3 shadow-lg w-56 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#EF4444]">
              <Clock size={13} aria-hidden="true" /> Closing soon
            </div>
            <div className="cv-heading font-bold text-lg mt-0.5">{formatDeadline(stats.closingSoon.deadline)}</div>
            <div className="text-[11px] text-black/50 dark:text-white/50 mt-1 truncate">{stats.closingSoon.title}</div>
          </Link>
        </motion.div>
      )}
    </section>
  );
}