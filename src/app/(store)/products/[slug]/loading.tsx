import { BrandLoader } from "@/components/site/brand-loader";

export default function ProductLoading() {
  return (
    <div className="container-page py-8 lg:py-12">
      <BrandLoader label="Loading this piece" className="min-h-[38vh]" />
      <div className="mt-4 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="animate-pulse">
          <div className="aspect-[4/5] rounded-[1.35rem] bg-sand/70 lg:sticky lg:top-32" />
        </div>
        <div className="space-y-4 animate-pulse">
          <div className="h-3 w-24 rounded-full bg-sand/80" />
          <div className="h-9 w-4/5 rounded-2xl bg-sand" />
          <div className="h-4 w-32 rounded-full bg-sand/80" />
          <div className="h-8 w-28 rounded-full bg-sand" />
          <div className="space-y-3 pt-4">
            <div className="h-3 w-full rounded-full bg-sand/70" />
            <div className="h-3 w-11/12 rounded-full bg-sand/70" />
            <div className="h-3 w-2/3 rounded-full bg-sand/70" />
          </div>
          <div className="pt-6">
            <div className="h-12 w-40 rounded-full bg-brand/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
