'use client';

// The customer's bookings: search in the banner, tabs with counts, one card per booking.
// GET /bookings/me returns at most 100 rows; filtering and counts happen here.

import { useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, ChevronRight, Clock, Store, Users } from 'lucide-react';
import { bookingsService } from '../../../lib/api/endpoints';
import { useLoad } from '../../../lib/hooks/useLoad';
import type { BookingSummary } from '../../../lib/types/booking';
import { bookingErrorMessage, deadlineLabel, formatDateRange, todayInNairobi } from '../../../lib/bookings/booking-ui';
import { Card, EmptyState, Notice, Skeleton } from '../../../components/ui/Surface';
import { Button, ButtonLink, buttonClass } from '../../../components/ui/Button';
import { HeroBanner, HeroSearch, Meta, PillTabs, Thumb } from '../../../components/ui/Dashboard';
import { BookingStatusBadge } from '../../../components/bookings/BookingStatusBadge';
import Link from 'next/link';

type Tab = 'upcoming' | 'requests' | 'past' | 'closed';

function tabOf(b: BookingSummary, today: string): Tab {
  if (b.status === 'requested') return 'requests';
  if (b.status === 'accepted') return b.endDate >= today ? 'upcoming' : 'past';
  if (b.status === 'completed') return 'past';
  return 'closed';
}

const EMPTY: Record<Tab, string> = {
  upcoming: 'Bookings a vendor has accepted appear here until the date has passed.',
  requests: 'Requests waiting for a vendor’s reply appear here.',
  past: 'Completed bookings appear here.',
  closed: 'Declined, expired and cancelled bookings appear here.',
};

function BookingCard({ b }: { b: BookingSummary }) {
  const left = b.status === 'requested' ? deadlineLabel(b.respondBy) : null;
  return (
    <li className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(3,2,7,0.04)] flex flex-col gap-4 sm:flex-row sm:items-start">
      <Thumb src={b.listing?.coverPhoto} size={88} fallback={<Calendar size={22} aria-hidden />} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-[17px] font-semibold text-text-primary truncate max-w-full">{b.listing?.title ?? 'Booking'}</h2>
          <BookingStatusBadge status={b.status} size="md" />
        </div>
        <div className="mt-2.5 flex flex-col gap-1.5 text-[14px] text-text-secondary">
          {b.vendor?.businessName && <Meta icon={<Store size={15} />}>{b.vendor.businessName}</Meta>}
          <Meta icon={<Calendar size={15} />}>{formatDateRange(b.startDate, b.endDate)}</Meta>
          <Meta icon={<Users size={15} />}>{b.guests.toLocaleString()} guest{b.guests === 1 ? '' : 's'}</Meta>
          {b.status === 'requested' && <Meta icon={<Clock size={15} />} tone="warning">{left ? `Vendor replies ${left}` : 'Reply due now'}</Meta>}
        </div>
      </div>
      <div className="flex sm:flex-col gap-2 sm:w-[168px] shrink-0">
        <ButtonLink href={`/customer/bookings/${b.id}`} variant="primary" className="flex-1 sm:flex-none">
          View details <ChevronRight size={15} aria-hidden />
        </ButtonLink>
        {b.listing?.id && (
          <Link href={`/store/${b.listing.id}`} className={buttonClass('secondary', 'md', 'flex-1 sm:flex-none')}>
            <ArrowUpRight size={15} aria-hidden /> View listing
          </Link>
        )}
      </div>
    </li>
  );
}

export default function CustomerBookingsPage() {
  const today = useMemo(() => todayInNairobi(), []);
  const { data, error, loading, reload } = useLoad(() => bookingsService.getMyBookings({ limit: 100 }), []);
  const [picked, setPicked] = useState<Tab | null>(null);
  const [q, setQ] = useState('');

  const all = data ?? [];
  const counts = all.reduce((acc, b) => { acc[tabOf(b, today)]++; return acc; }, { upcoming: 0, requests: 0, past: 0, closed: 0 } as Record<Tab, number>);
  // Open on the tab that has something, unless the customer picked one.
  const tab: Tab = picked ?? (counts.upcoming ? 'upcoming' : counts.requests ? 'requests' : counts.past ? 'past' : 'upcoming');
  const needle = q.trim().toLowerCase();
  const rows = all
    .filter((b) => tabOf(b, today) === tab)
    .filter((b) => !needle || b.listing?.title?.toLowerCase().includes(needle) || b.vendor?.businessName?.toLowerCase().includes(needle))
    .sort((a, b) => (tab === 'upcoming' || tab === 'requests' ? a.startDate.localeCompare(b.startDate) : b.startDate.localeCompare(a.startDate)));

  return (
    <div className="space-y-6">
      <HeroBanner title="My bookings" subtitle="Track your requests. Vendors reply within 24 hours, and you pay them directly.">
        <HeroSearch value={q} onChange={setQ} placeholder="Search by listing or vendor…" label="Search bookings" />
      </HeroBanner>

      <PillTabs label="Booking status" value={tab} onChange={setPicked}
        tabs={[
          { key: 'upcoming', label: 'Upcoming', count: counts.upcoming },
          { key: 'requests', label: 'Requests', count: counts.requests },
          { key: 'past', label: 'Past', count: counts.past },
          { key: 'closed', label: 'Cancelled', count: counts.closed },
        ]} />

      {error ? (
        <Notice tone="error" title={bookingErrorMessage(error, 'Could not load your bookings.')}
          action={<Button size="sm" variant="secondary" onClick={() => void reload()}>Retry</Button>} />
      ) : loading && !data ? (
        <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-[150px] w-full rounded-2xl" />)}</div>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState icon={<Calendar size={20} />} title={needle ? 'No bookings match your search' : all.length === 0 ? 'No bookings yet' : 'Nothing here'}
            action={all.length === 0 ? <ButtonLink href="/store" variant="primary">Browse listings</ButtonLink> : undefined}>
            {all.length === 0 ? 'Find a venue or service you like and send a booking request.' : EMPTY[tab]}
          </EmptyState>
        </Card>
      ) : (
        <ul className="space-y-4">{rows.map((b) => <BookingCard key={b.id} b={b} />)}</ul>
      )}
      {all.length >= 100 && <p className="text-center text-[12px] text-text-muted">Showing your 100 most recent bookings.</p>}
    </div>
  );
}
