import { BrandLoader } from "@/components/site/brand-loader";

export default function ProductsLoading() {
  return (
    <div className="container-page py-8 lg:py-12">
      <BrandLoader label="Loading the collection" className="min-h-[38vh]" />
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="animate-pulse" aria-hidden="true">
            <div className="aspect-[4/5] rounded-[1.35rem] bg-sand/70" />
            <div className="mt-4 h-3 w-16 rounded-full bg-sand/80" />
            <div className="mt-3 h-4 w-3/4 rounded-full bg-sand" />
            <div className="mt-3 h-3 w-1/2 rounded-full bg-sand/80" />
            <div className="mt-4 h-5 w-20 rounded-full bg-sand" />
          </div>
        ))}
      </div>
    </div>
  );
}
