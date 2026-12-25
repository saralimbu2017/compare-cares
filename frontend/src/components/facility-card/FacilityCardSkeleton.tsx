export function FacilityCardSkeleton() {
  return (
    <div
      className="motion-safe:animate-pulse overflow-hidden rounded-xl border-2 border-line bg-white"
      aria-hidden="true"
    >
      {/* Phone layout */}
      <div className="flex gap-3 p-3 md:hidden">
        <div className="size-22 shrink-0 rounded-lg bg-cloud" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <div className="h-4 w-3/4 rounded bg-cloud" />
          <div className="h-3 w-1/2 rounded bg-cloud" />
          <div className="h-3 w-1/3 rounded bg-cloud" />
        </div>
      </div>
      {/* Desktop layout */}
      <div className="hidden md:block">
        <div className="aspect-[16/10] bg-cloud" />
        <div className="space-y-3 p-4">
          <div className="h-5 w-2/3 rounded bg-cloud" />
          <div className="h-3 w-1/2 rounded bg-cloud" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="h-12 rounded-lg bg-cloud" />
            <div className="h-12 rounded-lg bg-cloud" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-line p-3">
        <div className="h-11 rounded-lg bg-cloud" />
        <div className="h-9 rounded-lg bg-cloud" />
      </div>
    </div>
  );
}
