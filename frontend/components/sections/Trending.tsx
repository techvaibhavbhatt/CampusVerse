"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import EventCard, { toCardEvent, type CardEvent } from "@/components/ui/EventCard";
import { EventGridSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import { getEvents, type ApiEvent } from "@/lib/api";
import { useBookmarks } from "@/lib/useBookmarks";

// Pick one event per category first, so the section is not four of the same kind.
function pickDiverse(events: ApiEvent[], limit: number): ApiEvent[] {
  const seen = new Set<string>();
  const picked: ApiEvent[] = [];

  for (const e of events) {
    if (picked.length >= limit) break;
    if (!seen.has(e.category)) {
      seen.add(e.category);
      picked.push(e);
    }
  }
  for (const e of events) {
    if (picked.length >= limit) break;
    if (!picked.includes(e)) picked.push(e);
  }
  return picked;
}

export default function Trending() {
  const [events, setEvents] = useState<CardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const { savedIds, toggle } = useBookmarks();

  useEffect(() => {
    let cancelled = false;
    getEvents()
      .then((data) => {
        if (!cancelled) setEvents(pickDiverse(data, 4).map(toCardEvent));
      })
      .catch(() => {
        if (!cancelled) setEvents([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="py-24 px-6 bg-black/[0.02] dark:bg-white/[0.02]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold text-[#06B6D4] mb-2 tracking-wide uppercase">Right now</p>
          <h2 className="cv-heading text-3xl md:text-4xl font-bold">Trending this week</h2>
        </div>

        {loading ? (
          <EventGridSkeleton count={4} />
        ) : events.length === 0 ? (
          <EmptyState
            icon={WifiOff}
            title="No events to show right now"
            description="Opportunities load from our live sync. Please check again in a moment."
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {events.map((ev) => (
              <EventCard key={ev.id} ev={ev} saved={savedIds.has(ev.id)} onToggleSave={toggle} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}