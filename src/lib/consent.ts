export const CONSENT_COOKIE = "shopwave_consent";
export const CONSENT_STORAGE_KEY = "shopwave_cookie_consent";
export const CONSENT_EVENT = "shopwave:consent";
export const CONSENT_OPEN_EVENT = "shopwave:open-consent";
export const CONSENT_ACCEPTED = "accepted";
export const CONSENT_ESSENTIAL = "essential";

export type ConsentChoice = typeof CONSENT_ACCEPTED | typeof CONSENT_ESSENTIAL;

export function parseConsent(value: string | null | undefined): ConsentChoice | null {
  if (value === CONSENT_ACCEPTED || value === CONSENT_ESSENTIAL) return value;
  return null;
}
