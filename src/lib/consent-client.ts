"use client";

import {
  CONSENT_ACCEPTED,
  CONSENT_COOKIE,
  CONSENT_EVENT,
  CONSENT_STORAGE_KEY,
  parseConsent,
  type ConsentChoice,
} from "./consent";

export function readConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // localStorage can be unavailable in private or restricted browsing modes
  }

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);

  return parseConsent(cookie ? decodeURIComponent(cookie) : null);
}

export function writeConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Still set the cookie so analytics consent is enforced server-side
  }

  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${choice}; path=/; max-age=31536000; samesite=lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

export { CONSENT_ACCEPTED };
