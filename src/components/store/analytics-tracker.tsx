"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_ACCEPTED, CONSENT_EVENT, CONSENT_STORAGE_KEY, type ConsentChoice } from "@/lib/consent";
import { readConsent } from "@/lib/consent-client";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastSent = useRef<string>("");
  const [consent, setConsent] = useState<ConsentChoice | null>(null);

  useEffect(() => {
    const update = () => setConsent(readConsent());
    update();
    window.addEventListener(CONSENT_EVENT, update);
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY) update();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CONSENT_EVENT, update);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!pathname) return;
    if (consent !== CONSENT_ACCEPTED) return;
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;

    const key = `sw_track:${pathname}`;
    try {
      const previous = window.sessionStorage.getItem(key);
      if (previous && Date.now() - Number(previous) < 4000) return;
      window.sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // storage unavailable — still track
    }

    const body = JSON.stringify({ path: pathname, referrer: document.referrer || null });
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  }, [consent, pathname]);

  return null;
}
