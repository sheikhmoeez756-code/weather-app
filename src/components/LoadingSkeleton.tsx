// A shimmering placeholder that mirrors the real layout, shown while data loads.
// Feels more polished than a spinner because the page "shape" appears instantly.

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl bg-white/10 ${className}`} />;
}

export default function LoadingSkeleton() {
  return (
    <div className="mt-2 flex animate-fade-up flex-col gap-4">
      {/* Hero */}
      <div className="flex items-center justify-between px-2 py-6 sm:py-10">
        <div className="flex flex-col gap-3">
          <Block className="h-6 w-40" />
          <Block className="h-4 w-28" />
          <Block className="h-24 w-48" />
          <Block className="h-5 w-32" />
        </div>
        <Block className="h-32 w-32 rounded-full" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Block key={i} className="h-24" />
        ))}
      </div>

      {/* Hourly + sun + daily panels */}
      <Block className="h-32 rounded-3xl" />
      <Block className="h-28 rounded-3xl" />
      <Block className="h-72 rounded-3xl" />
    </div>
  );
}
