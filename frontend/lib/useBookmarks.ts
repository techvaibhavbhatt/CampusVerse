"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile, toggleBookmark } from "@/lib/api";
import { getAuthUser } from "@/lib/auth";

// One place for all bookmark logic. It loads the user's saved events from the
// server (so the icon stays filled after a refresh) and toggles them.
export function useBookmarks() {
  const router = useRouter();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const user = getAuthUser();
    if (!user) return;
    let cancelled = false;
    getProfile(user.token)
      .then((profile) => {
        if (cancelled) return;
        const list: { _id: string }[] = profile.bookmarks || [];
        setSavedIds(new Set(list.map((b) => b._id)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = useCallback(
    async (eventId: string) => {
      const user = getAuthUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const flip = () =>
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (next.has(eventId)) next.delete(eventId);
          else next.add(eventId);
          return next;
        });
      flip();
      try {
        await toggleBookmark(user.token, eventId);
      } catch {
        flip();
      }
    },
    [router]
  );

  return { savedIds, toggle };
}