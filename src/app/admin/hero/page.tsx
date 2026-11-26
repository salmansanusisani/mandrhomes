import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { defaultHeroSlides } from "@/lib/hero";
import { HeroForm, type HeroFormSlide } from "@/components/admin/hero-form";

export const metadata: Metadata = { title: "Hero slides" };

export default async function AdminHeroPage() {
  const rows = await prisma.heroSlide.findMany({ orderBy: { position: "asc" }, take: 3 });

  const slides: HeroFormSlide[] = [1, 2, 3].map((position) => {
    const row = rows.find((entry) => entry.position === position);
    const fallback = defaultHeroSlides[position - 1];
    return {
      position,
      image: row?.image ?? fallback.image,
      alt: row?.alt ?? fallback.alt,
      eyebrow: row?.eyebrow ?? fallback.eyebrow,
      title: row?.title ?? fallback.title,
      accent: row?.accent ?? fallback.accent,
      copy: row?.copy ?? fallback.copy,
      href: row?.href ?? fallback.href,
      label: row?.label ?? fallback.label,
      secondaryHref: row?.secondaryHref ?? fallback.secondaryHref,
      secondaryLabel: row?.secondaryLabel ?? fallback.secondaryLabel,
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Storefront</p>
        <h1 className="display mt-1 text-3xl font-semibold">Hero slides</h1>
        <p className="mt-1 text-sm text-muted">Change the three homepage images, headings, copy and buttons.</p>
      </div>
      <HeroForm slides={slides} />
    </div>
  );
}
