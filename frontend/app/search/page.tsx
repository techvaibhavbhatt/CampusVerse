"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search as SearchIcon, SearchX, WifiOff } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import EventCard, { toCardEvent, type CardEvent } from "@/components/ui/EventCard";
import { EventGridSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import { getEvents } from "@/lib/api";
import { useBookmarks } from "@/lib/useBookmarks";

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams?.get("q") || "";

  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [events, setEvents] = useState<CardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [errored, setErrored] = useState(false);
  const { savedIds, toggle } = useBookmarks();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrored(false);

    getEvents(undefined, q)
      .then((data) => {
        if (!cancelled) setEvents(data.map(toCardEvent));
      })
      .catch(() => {
        if (!cancelled) setErrored(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={true} />

        <div className="pt-28 pb-10 px-6 max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Back home
          </Link>

          <div className="flex items-center gap-2 mb-2">
            <SearchIcon size={20} className="text-black/40 dark:text-white/40" aria-hidden="true" />
            <h1 className="cv-heading text-2xl md:text-3xl font-bold">
              {q ? "Results for \"" + q + "\"" : "All opportunities"}
            </h1>
          </div>
          <p className="text-black/50 dark:text-white/50 text-sm mb-10">
            {loading ? "Searching..." : events.length + (events.length === 1 ? " result" : " results") + " found"}
          </p>

          {loading && <EventGridSkeleton count={4} />}

          {!loading && errored && (
            <EmptyState
              icon={WifiOff}
              title="Couldn't reach the server"
              description="Make sure the backend is running, then try again."
              tone="error"
            />
          )}

          {!loading && !errored && events.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="No events match your search"
              description="Try a different keyword, or browse a category from the top menu."
            />
          )}

          {!loading && !errored && events.length > 0 && (
            <div className="grid md:grid-cols-2 gap-5">
              {events.map((ev) => (
                <EventCard key={ev.id} ev={ev} saved={savedIds.has(ev.id)} onToggleSave={toggle} />
              ))}
            </div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchResults />
    </Suspense>
  );
}