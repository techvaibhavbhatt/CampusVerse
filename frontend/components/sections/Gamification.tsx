"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Flame, Trophy } from "lucide-react";
import { getProfile } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

type Stats = { xp: number; streak: number; rank: number };

export default function Gamification() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const user = getAuthUser();
    if (!user) return;

    let cancelled = false;
    getProfile(user.token)
      .then((p) => {
        if (!cancelled) {
          setStats({ xp: p.xp ?? 0, streak: p.streak ?? 0, rank: p.rank ?? 0 });
        }
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const statBlock = "text-center min-w-[72px]";

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] p-10 md:p-14 text-white"
      >
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="relative grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <h2 className="cv-heading text-3xl md:text-4xl font-bold mb-3">Level up every day</h2>
            <p className="text-white/80 max-w-md">
              Check in once a day to earn XP, keep your streak alive, and climb the leaderboard.
            </p>
          </div>

          <div className="flex gap-5 justify-start md:justify-end items-center">
            {stats ? (
              <>
                <div className={statBlock}>
                  <div className="cv-heading text-3xl font-bold flex items-center gap-1 justify-center">
                    <Star size={20} aria-hidden="true" /> {stats.xp}
                  </div>
                  <p className="text-xs text-white/70 mt-1">XP earned</p>
                </div>
                <div className={statBlock}>
                  <div className="cv-heading text-3xl font-bold flex items-center gap-1 justify-center">
                    <Flame size={20} aria-hidden="true" /> {stats.streak}
                  </div>
                  <p className="text-xs text-white/70 mt-1">Day streak</p>
                </div>
                <div className={statBlock}>
                  <div className="cv-heading text-3xl font-bold flex items-center gap-1 justify-center">
                    <Trophy size={20} aria-hidden="true" /> #{stats.rank}
                  </div>
                  <p className="text-xs text-white/70 mt-1">Your rank</p>
                </div>
              </>
            ) : (
              <Link
                href="/signup"
                className="px-6 py-3 rounded-full text-sm font-semibold bg-white text-[#0F0F1A] hover:bg-white/90 hover:-translate-y-0.5 transition-all"
              >
                Sign up to start earning XP
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}