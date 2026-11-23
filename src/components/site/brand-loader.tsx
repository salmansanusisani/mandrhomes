import Image from "next/image";

export function BrandLoader({
  label = "Loading",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex min-h-[55vh] flex-col items-center justify-center gap-6 py-16 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative grid h-20 w-20 place-items-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-sand border-t-brand" />
        <Image
          src="/brand/mr-mark-navy.png"
          alt="M&R Homes"
          width={1126}
          height={582}
          className="h-14 w-auto animate-pulse"
          priority
        />
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-semibold text-ink">M&amp;R Homes</p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{label}</p>
      </div>
      <span className="sr-only">Loading, please wait.</span>
    </div>
  );
}
