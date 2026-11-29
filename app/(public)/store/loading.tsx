// app/(public)/store/loading.tsx
// Next.js wraps StorePage in a Suspense boundary automatically and shows
// this while the async Server Component fetches — this replaces the old
// client-side CardSkeleton/SidebarSkeleton/GridSkeleton loading-state
// juggling in StoreContent entirely. No hooks, no client code needed.

function CardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="aspect-[4/3] skeleton rounded-none" />
      <div className="p-3.5 space-y-2">
        <div className="h-3.5 skeleton w-3/4" />
        <div className="h-3 skeleton w-1/2" />
        <div className="h-2.5 skeleton w-1/3" />
        <div className="pt-2 flex items-end justify-between">
          <div className="h-5 skeleton w-20" />
          <div className="w-9 h-9 skeleton rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Phones show the category grid above the listings; mirror it while loading. */
function MobileCategorySkeleton() {
  return (
    <section className="lg:hidden px-3 pt-3 pb-2" aria-hidden>
      <div className="h-2.5 skeleton w-20 mb-3" />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="w-14 h-14 skeleton rounded-xl" />
            <div className="h-2.5 skeleton w-12" />
            <div className="h-2 skeleton w-9" />
          </div>
        ))}
      </div>
    </section>
  );
}

function SidebarSkeleton() {
  return (
    <div className="space-y-1 p-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-2.5">
          <div className="w-10 h-10 skeleton shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 skeleton w-24" />
            <div className="h-2.5 skeleton w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function StoreLoading() {
  const headerH = 'var(--header-h, 116px)';
  return (
    <div className="min-h-screen bg-page">
      <div className="flex max-w-screen-xl mx-auto">
        <aside className="hidden lg:block w-56 xl:w-64 shrink-0 bg-card border-r border-border sticky self-start"
          style={{ top: headerH, height: `calc(100vh - ${headerH})` }}>
          <SidebarSkeleton />
        </aside>
        <main className="flex-1 min-w-0" aria-busy="true" aria-label="Loading listings">
          <MobileCategorySkeleton />
          <div className="px-4 lg:px-6 pt-5"><div className="h-6 skeleton w-56" /></div>
          <div className="px-4 lg:px-6 py-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        </main>
      </div>
    </div>
  );
}