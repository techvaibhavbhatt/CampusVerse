"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Trophy,
  MapPin,
  Users,
  Clock,
  Bookmark,
  ExternalLink,
  ArrowLeft,
  FileQuestion,
  Share2,
  Check,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UrgencyMeter from "@/components/ui/UrgencyMeter";
import EmptyState from "@/components/ui/EmptyState";
import { getEventById, deadlineLabel, type ApiEvent } from "@/lib/api";
import { useBookmarks } from "@/lib/useBookmarks";

function DetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-6 pt-28 pb-10">
      <div className="skeleton h-6 w-24 rounded-full mb-4" />
      <div className="skeleton h-10 w-2/3 rounded-lg mb-3" />
      <div className="skeleton h-4 w-40 rounded-md mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function EventDetailsPage() {
  const params = useParams();
  const eventId = (params?.slug as string) || "";

  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [event, setEvent] = useState<ApiEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const { savedIds, toggle } = useBookmarks();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getEventById(eventId)
      .then((data) => {
        if (!cancelled) setEvent(data);
      })
      .catch(() => {
        if (!cancelled) setEvent(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  function openApply(url?: string) {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked, nothing to do
    }
  }

  function renderEvent(ev: ApiEvent) {
    const deadlineText = deadlineLabel(ev);
    const hasRealDeadline = deadlineText !== "Open now" && Boolean(ev.deadline);
    const deadlineDate =
      hasRealDeadline && ev.deadline
        ? new Date(ev.deadline).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "";
    const moneyLabel = ev.category === "Internship" ? "Stipend" : "Prize pool";
    const saved = savedIds.has(ev._id);
    const tile =
      "rounded-2xl bg-white dark:bg-[#14141F] border border-black/10 dark:border-white/10 p-4 shadow-lg";

    return (
      <>
        <div className="relative pt-24 pb-16 px-6 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white">
          <div className="max-w-5xl mx-auto">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white mb-6 transition-colors"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to events
            </Link>

            <div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15">{ev.category}</span>
            </div>
            <h1 className="cv-heading text-3xl md:text-5xl font-bold mt-4 mb-2">{ev.title}</h1>
            <p className="text-white/80 text-sm mb-6">Hosted by {ev.organizer}</p>

            <div className="flex flex-wrap gap-3">
              {ev.applyLink && (
                <button
                  type="button"
                  onClick={() => openApply(ev.applyLink)}
                  className="px-6 py-3 rounded-full text-sm font-semibold bg-white text-[#0F0F1A] hover:bg-white/90 hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  Apply now <ExternalLink size={14} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => toggle(ev._id)}
                aria-pressed={saved}
                className="px-5 py-3 rounded-full text-sm font-semibold border border-white/30 hover:bg-white/10 transition-colors flex items-center gap-2"
              >
                <Bookmark size={15} className={saved ? "fill-white" : ""} aria-hidden="true" />
                {saved ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                onClick={copyLink}
                aria-label="Copy link to this event"
                className="h-11 px-4 rounded-full border border-white/30 hover:bg-white/10 transition-colors flex items-center justify-center gap-2 text-sm font-semibold"
              >
                {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
                {copied ? "Link copied" : "Share"}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 -mt-8 mb-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={tile}>
              <div className="flex items-center gap-1.5 text-xs text-[#10B981] font-semibold mb-1">
                <Trophy size={13} aria-hidden="true" /> {moneyLabel}
              </div>
              <p className="cv-heading font-bold text-lg">{ev.prize || "Not disclosed"}</p>
            </div>
            <div className={tile}>
              <div className="flex items-center gap-1.5 text-xs text-black/50 dark:text-white/50 font-semibold mb-1">
                <MapPin size={13} aria-hidden="true" /> Mode
              </div>
              <p className="cv-heading font-bold text-lg">{ev.mode || "Online"}</p>
            </div>
            <div className={tile}>
              <div className="flex items-center gap-1.5 text-xs text-black/50 dark:text-white/50 font-semibold mb-1">
                <Users size={13} aria-hidden="true" /> Team size
              </div>
              <p className="cv-heading font-bold text-lg">{ev.teamSize || "Individual"}</p>
            </div>
            <div className={tile}>
              <div className="flex items-center gap-1.5 text-xs text-[#EF4444] font-semibold mb-1">
                <Clock size={13} aria-hidden="true" /> Deadline
              </div>
              <p className="cv-heading font-bold text-lg">{deadlineText}</p>
              {deadlineDate && <p className="text-xs text-black/40 dark:text-white/40 mt-0.5">{deadlineDate}</p>}
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-10">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="cv-heading font-bold text-xl mb-3">About this opportunity</h2>
              <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed">
                {ev.description || "The organizer has not shared a description. Open the official page for full details."}
              </p>
              {ev.eligibility && (
                <p className="text-sm text-black/60 dark:text-white/60 mt-3">
                  <span className="font-semibold text-black dark:text-white">Eligibility:</span> {ev.eligibility}
                </p>
              )}
              {ev.venue && (
                <p className="text-sm text-black/60 dark:text-white/60 mt-1">
                  <span className="font-semibold text-black dark:text-white">Location:</span> {ev.venue}
                </p>
              )}
            </section>

            {ev.applyLink && (
              <section className="rounded-2xl border border-black/10 dark:border-white/10 p-5">
                <h2 className="cv-heading font-bold text-base mb-2">Official application page</h2>
                <p className="text-xs text-black/50 dark:text-white/50 break-all mb-3">{ev.applyLink}</p>
                <button
                  type="button"
                  onClick={() => openApply(ev.applyLink)}
                  className="text-sm font-semibold text-[#6366F1] flex items-center gap-1.5 hover:gap-2.5 transition-all"
                >
                  Open official page <ExternalLink size={13} aria-hidden="true" />
                </button>
              </section>
            )}
          </div>

          <div>
            <div className="rounded-2xl border border-black/10 dark:border-white/10 p-5 sticky top-24">
              {hasRealDeadline && (
                <div className="mb-5">
                  <p className="text-xs font-semibold text-black/50 dark:text-white/50 mb-1.5">Time left</p>
                  <UrgencyMeter value={ev.urgencyScore} />
                  <p className="text-xs text-black/40 dark:text-white/40 mt-2">
                    {deadlineText}, closes {deadlineDate}
                  </p>
                </div>
              )}

              {(ev.registeredCount ?? 0) > 0 && (
                <p className="text-xs text-black/50 dark:text-white/50 mb-5">{ev.registeredCount} registered</p>
              )}

              {ev.applyLink ? (
                <button
                  type="button"
                  onClick={() => openApply(ev.applyLink)}
                  className="w-full px-4 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  Apply now <ExternalLink size={14} aria-hidden="true" />
                </button>
              ) : (
                <p className="text-xs text-black/50 dark:text-white/50">No application link listed for this event.</p>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={true} />

        {loading ? (
          <DetailSkeleton />
        ) : !event ? (
          <div className="pt-32 pb-20 px-6 max-w-2xl mx-auto">
            <EmptyState
              icon={FileQuestion}
              title="Event not found"
              description="This event may have closed and been removed, or the backend is not reachable right now."
              tone="error"
              action={
                <Link href="/" className="text-[#6366F1] font-semibold text-sm">
                  Back home
                </Link>
              }
            />
          </div>
        ) : (
          renderEvent(event)
        )}

        <Footer />
      </div>
    </div>
  );
}