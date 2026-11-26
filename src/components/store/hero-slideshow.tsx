"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

import type { HeroSlideView } from "@/lib/hero";

const AUTOPLAY_MS = 7000;

export function HeroSlideshow({ slides }: { slides: HeroSlideView[] }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const count = slides.length;
  const paused = hovered || focused;

  useEffect(() => {
    if (count > 0 && active >= count) setActive(0);
  }, [active, count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [active, paused, count]);

  if (count === 0) return null;

  const slide = slides[active] ?? slides[0];
  const goTo = (index: number) => setActive((index + count) % count);

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.25) return;

    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 400);
    goTo(active + (dx < 0 ? 1 : -1));
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLElement>) => {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section
      className="relative isolate overflow-hidden bg-brand-dark text-cream"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClickCapture={handleClickCapture}
      aria-roledescription="carousel"
      aria-label="M&R Homes highlights"
    >
      <div className="relative flex min-h-[560px] flex-col sm:min-h-[620px] lg:min-h-[690px]">
        <div className="absolute inset-0">
          {slides.map((item, index) => {
            const isActive = index === active;
            return (
              <div
                key={`${item.image}-${index}`}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
                aria-hidden={!isActive}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className={`object-cover transition-transform duration-[7000ms] ease-out motion-reduce:scale-100 ${
                    isActive ? "scale-105" : "scale-100"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-dark/35 via-brand-dark/10 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-dark/25 via-transparent to-transparent" />

        <div className="container-page relative flex flex-1 items-end pb-8 pt-28 sm:pb-10 sm:pt-32 lg:pb-14">
          <div key={active} className="hero-copy max-w-2xl">
            {slide.eyebrow && (
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-cream/90 [text-shadow:0_1px_6px_rgba(10,17,48,0.95)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" /> {slide.eyebrow}
              </p>
            )}
            <h1 className="display mt-4 text-[clamp(2rem,8.2vw,2.9rem)] font-semibold leading-[1.02] [text-wrap:wrap] [text-shadow:0_2px_4px_rgba(10,17,48,0.95),0_6px_20px_rgba(10,17,48,0.85),0_14px_48px_rgba(10,17,48,0.7)] sm:mt-5 sm:text-6xl sm:[text-wrap:balance] xl:text-7xl">
              {slide.title}
              {slide.accent && (
                <>
                  <br />
                  <span className="text-cream/90">{slide.accent}</span>
                </>
              )}
            </h1>
            {slide.copy && (
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/95 [text-shadow:0_1px_3px_rgba(10,17,48,0.95),0_4px_18px_rgba(10,17,48,0.9),0_10px_40px_rgba(10,17,48,0.75)] sm:mt-6 sm:text-base">
                {slide.copy}
              </p>
            )}
            {(slide.label || slide.secondaryLabel) && (
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
                {slide.label && (
                  <Link
                    href={slide.href || "/products"}
                    className="btn h-12 w-full bg-cream px-7 text-[15px] text-brand-dark hover:bg-white sm:w-auto"
                  >
                    {slide.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {slide.secondaryLabel && slide.secondaryHref && (
                  <Link
                    href={slide.secondaryHref}
                    className="btn h-12 w-full border border-white/30 bg-brand-dark/35 px-6 text-cream backdrop-blur-sm hover:bg-brand-dark/55 sm:w-auto"
                  >
                    {slide.secondaryLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {count > 1 && (
          <div className="container-page relative flex items-center justify-between gap-4 pb-5 sm:pb-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                aria-label="Previous slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:border-white/40 hover:bg-white/20"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="ml-1 flex items-center gap-2" aria-label="Choose a slide">
                {slides.map((item, index) => (
                  <button
                    key={`${item.image}-${index}`}
                    type="button"
                    aria-label={`Go to slide ${index + 1}: ${item.title}`}
                    aria-current={index === active ? "true" : undefined}
                    onClick={() => goTo(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === active ? "w-8 bg-white" : "w-3 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => goTo(active + 1)}
                aria-label="Next slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition hover:border-white/40 hover:bg-white/20"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/60">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
