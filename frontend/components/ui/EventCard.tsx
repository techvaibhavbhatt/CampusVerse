"use client";

import Link from "next/link";
import { Trophy, MapPin, Users, Bookmark, ExternalLink } from "lucide-react";
import UrgencyMeter from "@/components/ui/UrgencyMeter";
import { deadlineLabel, type ApiEvent } from "@/lib/api";

export type CardEvent = {
  id: string;
  tag: string;
  title: string;
  org: string;
  prize: string;
  mode: string;
  registered: number;
  deadlineText: string;
  urgency: number;
  applyUrl?: string;
  perk?: string;
};

export function toCardEvent(e: ApiEvent): CardEvent {
  return {
    id: e._id,
    tag: e.category,
    title: e.title,
    org: e.organizer,
    prize: e.prize || "Not disclosed",
    mode: e.mode || "Online",
    registered: e.registeredCount ?? 0,
    deadlineText: deadlineLabel(e),
    urgency: e.urgencyScore,
    applyUrl: e.applyLink,
    perk: e.perk,
  };
}

type Props = {
  ev: CardEvent;
  saved: boolean;
  onToggleSave: (id: string) => void;
};

export default function EventCard({ ev, saved, onToggleSave }: Props) {
  function openApply() {
    if (ev.applyUrl) {
      window.open(ev.applyUrl, "_blank", "noopener,noreferrer");
    }
  }

  const iconBtn = "w-8 h-8 rounded-full border flex items-center justify-center transition-colors";

  return (
    <div className="flex flex-col rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#6366F1]/10 text-[#6366F1]">
              {ev.tag}
            </span>
            {ev.perk && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#10B981]/10 text-[#10B981]">
                {ev.perk}
              </span>
            )}
          </div>
          <Link href={"/event/" + ev.id} className="block">
            <h3 className="cv-heading font-bold text-lg mt-3 hover:text-[#6366F1] transition-colors">
              {ev.title}
            </h3>
          </Link>
          <p className="text-xs text-black/40 dark:text-white/40 mt-0.5">{ev.org}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ev.applyUrl && (
            <button
              type="button"
              onClick={openApply}
              aria-label={"Apply to " + ev.title}
              title="Apply on the official page"
              className={
                iconBtn +
                " border-black/10 dark:border-white/15 hover:bg-[#6366F1] hover:text-white hover:border-transparent"
              }
            >
              <ExternalLink size={14} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleSave(ev.id)}
            aria-pressed={saved}
            aria-label={saved ? "Remove bookmark" : "Bookmark this event"}
            className={
              iconBtn +
              (saved
                ? " border-[#6366F1]/40 text-[#6366F1] bg-[#6366F1]/10"
                : " border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10")
            }
          >
            <Bookmark size={14} className={saved ? "fill-current" : ""} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-black/50 dark:text-white/50 mb-4">
        <span className="flex items-center gap-1">
          <Trophy size={12} aria-hidden="true" /> {ev.prize}
        </span>
        <span className="flex items-center gap-1">
          <MapPin size={12} aria-hidden="true" /> {ev.mode}
        </span>
        {ev.registered > 0 && (
          <span className="flex items-center gap-1">
            <Users size={12} aria-hidden="true" /> {ev.registered} registered
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="font-medium text-black/50 dark:text-white/50">Deadline</span>
        <span className="font-semibold">{ev.deadlineText}</span>
      </div>
      <UrgencyMeter value={ev.urgency} />

      {ev.applyUrl && (
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={openApply}
            className="w-full px-4 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            Apply now <ExternalLink size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}