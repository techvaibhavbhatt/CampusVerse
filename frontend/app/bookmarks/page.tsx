"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, ArrowLeft, Trophy, MapPin } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getProfile } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

type BookmarkedEvent = {
  _id: string;
  title: string;
  organizer: string;
  category: string;
  prize?: string;
  mode?: string;
};

export default function BookmarksPage() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkedEvent[]>([]);

  useEffect(() => {
    const user = getAuthUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setLoggedIn(true);
    getProfile(user.token)
      .then((profile) => setBookmarks(profile.bookmarks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={true} />

        <div className="pt-28 pb-20 px-6 max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white mb-10">
            <ArrowLeft size={14} /> Back home
          </Link>

          {!loggedIn && !loading && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-5">
                <Bookmark size={26} className="text-[#6366F1]" />
              </div>
              <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-2">Log in to see your bookmarks</h1>
              <Link href="/login" className="inline-block mt-4 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]">
                Log in
              </Link>
            </div>
          )}

          {loggedIn && loading && <p className="text-sm text-black/40 dark:text-white/40 text-center">Loading...</p>}

          {loggedIn && !loading && bookmarks.length === 0 && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-5">
                <Bookmark size={26} className="text-[#6366F1]" />
              </div>
              <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-2">No bookmarks yet</h1>
              <p className="text-sm text-black/50 dark:text-white/50 max-w-sm mx-auto">
                Tap the bookmark icon on any event to save it here.
              </p>
            </div>
          )}

          {loggedIn && !loading && bookmarks.length > 0 && (
            <>
              <h1 className="cv-heading text-2xl md:text-3xl font-bold mb-8">Your bookmarks</h1>
              <div className="grid md:grid-cols-2 gap-5">
                {bookmarks.map((ev) => (
                  <div key={ev._id} className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#6366F1]/10 text-[#6366F1]">{ev.category}</span>
                    <h3 className="cv-heading font-bold text-lg mt-3">{ev.title}</h3>
                    <p className="text-xs text-black/40 dark:text-white/40 mt-0.5 mb-3">{ev.organizer}</p>
                    <div className="flex gap-4 text-xs text-black/50 dark:text-white/50">
                      {ev.prize && <span className="flex items-center gap-1"><Trophy size={12} /> {ev.prize}</span>}
                      {ev.mode && <span className="flex items-center gap-1"><MapPin size={12} /> {ev.mode}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}
