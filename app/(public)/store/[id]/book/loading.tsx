// Skeleton for /store/[id]/book. Mirrors page.tsx: back link, heading, then the form card
// beside (and, on phones, below) the listing summary. The heading text is static, so it is
// real text; keep it in step with page.tsx. The form card is APPROXIMATE (BookingRequestForm
// has its own client-side loading); adjust its heights once the form is final.

export default function BookListingLoading() {
  return (
    <div role="status" aria-busy="true" className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-12">
      <span className="sr-only">Loading booking form</span>

      <div aria-hidden className="mb-4 h-[16.5px] flex items-center"><div className="skeleton h-3 w-28" /></div>
      <h1 className="text-2xl font-black text-gray-900 tracking-tight mb-1">Request to book</h1>
      <p className="text-sm text-gray-500 mb-6">Choose your dates and send a request. The vendor replies within 24 hours.</p>

      <div aria-hidden className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-5">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-[300px] rounded-xl" />
          <div className="grid grid-cols-2 gap-3">
            <div className="skeleton h-11 rounded-xl" />
            <div className="skeleton h-11 rounded-xl" />
          </div>
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-11 rounded-xl" />
        </div>

        <aside className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm lg:sticky lg:top-20 order-first lg:order-none">
          <div className="skeleton h-36 rounded-none" />
          <div className="p-4 space-y-2">
            <div className="h-5 flex items-center"><div className="skeleton h-3.5 w-3/4" /></div>
            <div className="h-4 flex items-center"><div className="skeleton h-3 w-1/2" /></div>
            <div className="h-4 flex items-center"><div className="skeleton h-3 w-2/5" /></div>
            <div className="h-4 flex items-center"><div className="skeleton h-3 w-1/3" /></div>
            <div className="pt-1 border-t border-gray-50">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[17.9px] flex items-center"><div className={`skeleton h-2.5 ${i === 3 ? 'w-1/2' : 'w-full'}`} /></div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}