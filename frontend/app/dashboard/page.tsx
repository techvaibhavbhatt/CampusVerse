"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Trophy, Star, Bookmark, ArrowLeft, Award } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getProfile, checkIn, getLeaderboard, type LeaderboardUser } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

type Profile = {
  name: string;
  xp: number;
  streak: number;
  rank: number;
  bookmarks: { _id: string; title: string; category: string }[];
};

export default function DashboardPage() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMsg, setCheckInMsg] = useState("");

  async function loadData() {
    const user = getAuthUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setLoggedIn(true);
    try {
      const [profileData, leaderboardData] = await Promise.all([
        getProfile(user.token),
        getLeaderboard(),
      ]);
      setProfile(profileData);
      setLeaderboard(leaderboardData);
    } catch {
      // ignore — likely backend not reachable
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCheckIn() {
    const user = getAuthUser();
    if (!user) return;
    setCheckingIn(true);
    try {
      const res = await checkIn(user.token);
      setCheckInMsg(res.message);
      await loadData();
    } catch {
      setCheckInMsg("Couldn't check in right now");
    } finally {
      setCheckingIn(false);
    }
  }

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={true} />

        <div className="pt-28 pb-20 px-6 max-w-5xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white mb-8">
            <ArrowLeft size={14} /> Back home
          </Link>

          {!loggedIn && !loading && (
            <div className="text-center">
              <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-4">Log in to see your dashboard</h1>
              <Link href="/login" className="inline-block px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]">
                Log in
              </Link>
            </div>
          )}

          {loggedIn && loading && <p className="text-sm text-black/40 dark:text-white/40">Loading...</p>}

          {loggedIn && !loading && profile && (
            <>
              <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-8">Hi, {profile.name.split(" ")[0]} 👋</h1>

              <div className="grid sm:grid-cols-3 gap-4 mb-10">
                <div className="rounded-2xl border border-black/10 dark:border-white/10 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] mb-2"><Star size={14} /> XP earned</div>
                  <p className="cv-heading text-3xl font-bold">{profile.xp}</p>
                </div>
                <div className="rounded-2xl border border-black/10 dark:border-white/10 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#EF4444] mb-2"><Flame size={14} /> Day streak</div>
                  <p className="cv-heading text-3xl font-bold">{profile.streak}</p>
                </div>
                <div className="rounded-2xl border border-black/10 dark:border-white/10 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6366F1] mb-2"><Trophy size={14} /> Your rank</div>
                  <p className="cv-heading text-3xl font-bold">#{profile.rank}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] p-6 text-white mb-10 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="font-semibold mb-1">Daily check-in</p>
                  <p className="text-sm text-white/80">Check in once a day to build your streak and earn 10 XP.</p>
                </div>
                <div className="text-right">
                  <button
                    onClick={handleCheckIn}
                    disabled={checkingIn}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white text-[#0F0F1A] hover:bg-white/90 transition-colors disabled:opacity-60"
                  >
                    {checkingIn ? "..." : "Check in"}
                  </button>
                  {checkInMsg && <p className="text-xs text-white/80 mt-2">{checkInMsg}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <section>
                  <h2 className="cv-heading font-bold text-lg mb-4 flex items-center gap-2">
                    <Bookmark size={16} /> Your bookmarks
                  </h2>
                  {profile.bookmarks.length === 0 ? (
                    <p className="text-sm text-black/40 dark:text-white/40">
                      No bookmarks yet.{" "}
                      <Link href="/" className="text-[#6366F1] font-semibold">Browse events</Link>
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {profile.bookmarks.map((b) => (
                        <div key={b._id} className="rounded-xl border border-black/10 dark:border-white/10 p-4">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#6366F1]/10 text-[#6366F1]">{b.category}</span>
                          <p className="font-semibold text-sm mt-2">{b.title}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section>
                  <h2 className="cv-heading font-bold text-lg mb-4 flex items-center gap-2">
                    <Award size={16} /> Leaderboard
                  </h2>
                  <div className="space-y-2">
                    {leaderboard.map((u, i) => (
                      <div key={u._id} className="flex items-center justify-between rounded-xl border border-black/10 dark:border-white/10 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold w-5 text-black/40 dark:text-white/40">#{i + 1}</span>
                          <div>
                            <p className="text-sm font-semibold">{u.name}</p>
                            {u.college && <p className="text-xs text-black/40 dark:text-white/40">{u.college}</p>}
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#6366F1]">{u.xp} XP</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}