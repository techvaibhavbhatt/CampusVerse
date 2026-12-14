export function EventCardSkeleton() {
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="skeleton h-5 w-20 rounded-full mb-3" />
          <div className="skeleton h-5 w-3/4 rounded-md mb-2" />
          <div className="skeleton h-3 w-1/3 rounded-md" />
        </div>
        <div className="skeleton w-8 h-8 rounded-full shrink-0" />
      </div>
      <div className="flex gap-4 mb-4">
        <div className="skeleton h-3 w-16 rounded-md" />
        <div className="skeleton h-3 w-16 rounded-md" />
        <div className="skeleton h-3 w-20 rounded-md" />
      </div>
      <div className="skeleton h-3 w-full rounded-full mb-1.5" />
      <div className="skeleton h-1.5 w-full rounded-full" />
    </div>
  );
}

export function EventGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 p-6">
      <div className="skeleton w-11 h-11 rounded-xl mb-4" />
      <div className="skeleton h-4 w-24 rounded-md mb-2" />
      <div className="skeleton h-3 w-16 rounded-md" />
    </div>
  );
}