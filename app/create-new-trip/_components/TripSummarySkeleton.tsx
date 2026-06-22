export default function TripSummarySkeleton() {
  return (
    <div className="h-full overflow-y-auto rounded-2xl border bg-white shadow-sm animate-pulse">
      <div className="h-40 bg-gray-200 rounded-t-2xl" />

      <div className="p-4 space-y-6">

        {/* Hotels skeleton */}
        <section>
          <div className="h-3 bg-gray-200 rounded w-20 mb-3" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-xl border overflow-hidden">
                <div className="h-24 bg-gray-200" />
                <div className="p-2 space-y-1.5">
                  <div className="h-2 bg-gray-200 rounded w-3/4" />
                  <div className="h-2 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Itinerary skeleton */}
        <section>
          <div className="h-3 bg-gray-200 rounded w-20 mb-3" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl border" />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
