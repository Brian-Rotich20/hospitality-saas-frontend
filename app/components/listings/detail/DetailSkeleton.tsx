// Loading skeletons for the listing detail page (/store/[id]).
// Server-safe: no hooks, no client code. They mirror app/(public)/store/[id]/page.tsx
// section by section (same container, breakpoints and fixed heights) so nothing moves when
// the real page streams in. If page.tsx changes layout, change this file too.
// Text rows use fixed heights taken from the real type sizes (e.g. 14px at 1.7 = 23.8px).

function Bone({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

/** Body text rows: 14px at 1.7 line height, last row shorter. */
function TextLines({ lines, className = '' }: { lines: number; className?: string }) {
  return (
    <div className={`text-[14px] ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-[23.8px] flex items-center">
          <Bone className={`h-3.5 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
        </div>
      ))}
    </div>
  );
}

/** Mirrors ContactPanel. Assumes three channels (WhatsApp, call, email); real height varies with the vendor. */
function ContactSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <h2 className="text-[15px] font-semibold text-text-primary">Contact the vendor</h2>
      <div className="mt-3 flex items-center gap-3">
        <Bone className="w-10 h-10 rounded-full shrink-0" />
        <div className="space-y-1.5">
          <Bone className="h-3.5 w-32" />
          <Bone className="h-3 w-24" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Bone className="h-11 rounded-xl" />
        <Bone className="h-11 rounded-xl" />
        <Bone className="h-11 rounded-xl" />
      </div>
    </div>
  );
}

/** Mirrors BookingPanel: price (20px), h-11 button, two lines of helper text. */
function BookingSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="h-[30px] flex items-center"><Bone className="h-6 w-36" /></div>
      <Bone className="mt-4 h-11 rounded-xl" />
      <div className="mt-3">
        <div className="h-[19.5px] flex items-center"><Bone className="h-3 w-full" /></div>
        <div className="h-[19.5px] flex items-center"><Bone className="h-3 w-2/3" /></div>
      </div>
    </div>
  );
}

/**
 * Mirrors ReviewSection. Also used as the Suspense fallback inside the real page, where the
 * review count is already known: pass summary={count > 0} and items={Math.min(count, 2)}.
 */
export function ReviewsSkeleton({ summary = true, items = 2 }: { summary?: boolean; items?: number }) {
  return (
    <section aria-hidden>
      <h2 className="text-[17px] font-semibold text-text-primary mb-4">Reviews</h2>

      {summary && (
        <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10 items-center bg-card border border-border rounded-2xl p-5 mb-6">
          <div>
            <Bone className="h-8 w-20" />
            <Bone className="mt-2 h-4 w-24" />
            <Bone className="mt-1 h-[18px] w-16" />
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[18px] flex items-center gap-3">
                <Bone className="h-3 w-14" />
                <Bone className="h-2 flex-1 rounded-full" />
                <Bone className="h-3 w-6" />
              </div>
            ))}
          </div>
        </div>
      )}

      {items > 0 ? (
        <ul className="mt-2 divide-y divide-border">
          {Array.from({ length: items }).map((_, i) => (
            <li key={i} className="py-5 first:pt-0">
              <div className="flex items-center gap-3">
                <Bone className="w-10 h-10 rounded-full shrink-0" />
                <div className="space-y-1.5">
                  <Bone className="h-3.5 w-28" />
                  <Bone className="h-3 w-36" />
                </div>
              </div>
              <TextLines lines={3} className="mt-3 max-w-[68ch]" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 h-[21px] flex items-center"><Bone className="h-3.5 w-80 max-w-full" /></div>
      )}
    </section>
  );
}

export function ListingDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="bg-page min-h-screen pb-28 lg:pb-16">
      <span className="sr-only">Loading listing</span>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6" aria-hidden>
        {/* Breadcrumb: pt-5 pb-3, 12px text (18px row) */}
        <div className="pt-5 pb-3">
          <div className="h-[18px] flex items-center gap-2">
            <Bone className="h-3 w-14" />
            <Bone className="h-3 w-16" />
            <Bone className="h-3 w-40" />
          </div>
        </div>

        {/* Title, meta line and Share/Save pills */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-5">
          <div className="min-w-0 flex-1">
            <Bone className="h-7 sm:h-8 w-4/5 sm:w-3/5" />
            <div className="mt-2 h-[19.5px] flex items-center"><Bone className="h-3.5 w-64 max-w-full" /></div>
          </div>
          <div className="flex gap-2">
            <Bone className="h-10 w-[94px] rounded-full" />
            <Bone className="h-10 w-[84px] rounded-full" />
          </div>
        </div>

        {/* Gallery: edge-to-edge 4:3 on phones, one fixed-height frame from sm up */}
        <Bone className="sm:hidden -mx-4 aspect-[4/3] rounded-none" />
        <Bone className="hidden sm:block h-[400px] lg:h-[460px] rounded-2xl" />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 items-start">
          <div className="min-w-0 space-y-10">
            <section>
              <div className="h-[25.5px] mb-3 flex items-center"><Bone className="h-4 w-44" /></div>
              <TextLines lines={6} className="max-w-[68ch]" />
            </section>

            {/* Phones only: contact sits after the description */}
            <div className="lg:hidden"><ContactSkeleton /></div>

            <section>
              <h2 className="text-[17px] font-semibold text-text-primary mb-3">Good to know</h2>
              <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
                {['Pricing', 'Payment', 'On LinkMart since'].map((label) => (
                  <div key={label} className="bg-card px-4 py-3.5">
                    <dt className="text-[12px] text-text-secondary">{label}</dt>
                    <dd className="mt-0.5 h-[21px] flex items-center"><Bone className="h-3.5 w-3/4" /></dd>
                  </div>
                ))}
              </dl>
            </section>

            <ReviewsSkeleton />
          </div>

          {/* Desktop only: booking + contact column */}
          <aside className="hidden lg:block space-y-4">
            <BookingSkeleton />
            <ContactSkeleton />
          </aside>
        </div>
      </div>

      {/* Phones: the real page has a fixed booking bar; keep the bottom stable */}
      <div aria-hidden className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-card border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-4 shadow-[0_-4px_16px_rgba(3,2,7,0.06)]">
        <Bone className="h-5 w-28" />
        <Bone className="h-11 w-36 rounded-xl" />
      </div>
    </div>
  );
}