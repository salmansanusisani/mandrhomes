"use client";

import Link from "next/link";
import { Cookie } from "lucide-react";
import { useEffect, useState } from "react";
import { CONSENT_ACCEPTED, CONSENT_ESSENTIAL, CONSENT_OPEN_EVENT, type ConsentChoice } from "@/lib/consent";
import { readConsent, writeConsent } from "@/lib/consent-client";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!readConsent()) setVisible(true);

    const open = () => setVisible(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  if (!visible) return null;

  const choose = (choice: ConsentChoice) => {
    writeConsent(choice);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[80] p-3 sm:p-5"
    >
      <div className="container-page">
        <div className="mx-auto max-w-3xl rounded-2xl border border-sand bg-white p-4 shadow-lift sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
              <Cookie className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Your privacy matters</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                We use essential cookies to keep your cart and sign-in working. With your permission, we also use a
                first-party analytics cookie to understand how the store is used.{" "}
                <Link href="/privacy" className="font-semibold text-brand hover:underline">
                  Privacy policy
                </Link>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => choose(CONSENT_ACCEPTED)} className="btn-primary btn-sm">
                  Accept all
                </button>
                <button type="button" onClick={() => choose(CONSENT_ESSENTIAL)} className="btn-outline btn-sm">
                  Essential only
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
