import "server-only";
import { prisma } from "./db";

export type HeroSlideView = {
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

export const defaultHeroSlides: HeroSlideView[] = [
  {
    image: "/brand/hero-gallery.jpg",
    alt: "A gallery wall layered with art, sculptural objects and warm lighting",
    eyebrow: "The M&R home edit · Abuja",
    title: "Turning spaces",
    accent: "into masterpieces.",
    copy: "Sculptural plants, hand-finished planters and quiet objects — curated for rooms that feel personal, layered and lived in.",
    href: "/products",
    label: "Shop the collection",
    secondaryHref: "/products?category=decor",
    secondaryLabel: "Explore décor",
  },
  {
    image: "/brand/hero-living.avif",
    alt: "A layered living room with sculptural furniture and greenery",
    eyebrow: "The living edit",
    title: "Blending elegance",
    accent: "with excellence.",
    copy: "Considered furniture, soft rugs and statement seating chosen to work together — and to grow with the way you actually live.",
    href: "/products?category=furniture",
    label: "Shop furniture",
    secondaryHref: "/products?category=rugs",
    secondaryLabel: "Browse rugs",
  },
  {
    image: "/brand/hero-plants.jpg",
    alt: "A shelf of lush plants and textured planters",
    eyebrow: "The green edit",
    title: "Redefining interiors",
    accent: "with expertise.",
    copy: "Layer leaf shape, height and texture rather than simply filling a corner. Our greenery is chosen to be sculptural on its own and richer as a collection.",
    href: "/products?category=plants",
    label: "Shop plants",
    secondaryHref: "/products?category=planters",
    secondaryLabel: "Find a planter",
  },
];

export async function getHeroSlides(): Promise<HeroSlideView[]> {
  try {
    const slides = await prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: { position: "asc" },
      take: 3,
    });
    if (slides.length > 0) {
      return slides.map((slide) => ({
        image: slide.image,
        alt: slide.alt,
        eyebrow: slide.eyebrow,
        title: slide.title,
        accent: slide.accent,
        copy: slide.copy,
        href: slide.href,
        label: slide.label,
        secondaryHref: slide.secondaryHref,
        secondaryLabel: slide.secondaryLabel,
      }));
    }
  } catch {
    return defaultHeroSlides;
  }
  return defaultHeroSlides;
}
