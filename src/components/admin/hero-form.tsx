"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { saveHeroSlidesAction } from "@/app/actions/admin";
import { HeroImageField } from "@/components/admin/hero-image-field";

export type HeroFormSlide = {
  position: number;
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  accent: string;
  copy: string;
  href: string;
  label: string;
  secondaryHref: string;
  secondaryLabel: string;
};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? "Saving…" : "Save hero slides"}
    </button>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} className="input" {...props} />
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function HeroForm({ slides }: { slides: HeroFormSlide[] }) {
  const [state, action] = useActionState(saveHeroSlidesAction, null);
  const errors = state?.errors ?? {};

  return (
    <form action={action} className="space-y-6">
      {state?.message && (
        <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
          {state.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{state.message}</span>
        </div>
      )}

      {slides.map((slide) => {
        const prefix = `slide-${slide.position}-`;
        return (
          <section key={slide.position} className="rounded-2xl border border-sand bg-white p-5">
            <h2 className="text-sm font-semibold">Slide {slide.position}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <HeroImageField
                  name={`${prefix}image`}
                  defaultValue={slide.image}
                  error={errors[`${prefix}image`]}
                />
              </div>
              <div className="sm:col-span-2">
                <Field label="Image alt text" name={`${prefix}alt`} defaultValue={slide.alt} error={errors[`${prefix}alt`]} required />
              </div>
              <Field label="Eyebrow" name={`${prefix}eyebrow`} defaultValue={slide.eyebrow} error={errors[`${prefix}eyebrow`]} />
              <Field label="Title" name={`${prefix}title`} defaultValue={slide.title} error={errors[`${prefix}title`]} required />
              <Field label="Accent line" name={`${prefix}accent`} defaultValue={slide.accent} error={errors[`${prefix}accent`]} />
              <div className="sm:col-span-2">
                <Field label="Body copy" name={`${prefix}copy`} defaultValue={slide.copy} error={errors[`${prefix}copy`]} required />
              </div>
              <Field label="Primary button URL" name={`${prefix}href`} defaultValue={slide.href} error={errors[`${prefix}href`]} />
              <Field label="Primary button text" name={`${prefix}label`} defaultValue={slide.label} error={errors[`${prefix}label`]} />
              <Field label="Secondary button URL" name={`${prefix}secondaryHref`} defaultValue={slide.secondaryHref} error={errors[`${prefix}secondaryHref`]} />
              <Field label="Secondary button text" name={`${prefix}secondaryLabel`} defaultValue={slide.secondaryLabel} error={errors[`${prefix}secondaryLabel`]} />
            </div>
          </section>
        );
      })}

      <Submit />
    </form>
  );
}
