"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type GalleryImage = { id: string; url: string; alt: string | null };

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = images.length;
  const current = images[active];

  useEffect(() => {
    if (count > 0 && active >= count) setActive(0);
  }, [active, count]);

  if (!current) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-3xl bg-sand/60 text-muted">
        <Sparkles className="h-10 w-10" />
      </div>
    );
  }

  const goTo = (index: number) => setActive((index + count) % count);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    goTo(active + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="space-y-3">
      <div
        className="group relative aspect-square touch-pan-y overflow-hidden rounded-3xl bg-sand/60"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label={`${name} images`}
      >
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt ?? name}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/85 text-ink shadow-sm backdrop-blur transition hover:bg-white sm:left-3 sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label="Next image"
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/85 text-ink shadow-sm backdrop-blur transition hover:bg-white sm:right-3 sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-dark/55 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-white backdrop-blur">
              {active + 1} / {count}
            </p>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto pb-1" aria-label="Choose an image">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "relative h-16 w-16 shrink-0 snap-start overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-20",
                index === active ? "border-brand" : "border-transparent opacity-70 hover:opacity-100",
              )}
              aria-label={`View image ${index + 1} of ${count}`}
              aria-current={index === active ? "true" : undefined}
            >
              <Image src={image.url} alt={image.alt ?? name} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
