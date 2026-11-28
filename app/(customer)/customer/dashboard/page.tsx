'use client';

// Customer home: a welcome banner, three live figures, upcoming bookings and a few listings to
// explore. Data: GET /bookings/me (the customer's own bookings), GET /users/me/saved and
// GET /listings (public catalogue).

import { useMemo } from 'react';
import { Calendar, Clock, Heart, Search, Users } from 'lucide-react';
import { bookingsService, customerService, listingsService } from '../../../lib/api/endpoints';
import { useLoad } from '../../../lib/hooks/useLoad';
import { useAuth } from '../../../lib/auth/auth.context';
import { deadlineLabel, formatDateRange, todayInNairobi } from '../../../lib/bookings/booking-ui';
import type { BookingSummary } from '../../../lib/types/booking';
import type { Listing } from '../../../lib/types/listing';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Surface';
import { Button, ButtonLink } from '../../../components/ui/Button';
import { HeroBanner, HeroLink, ItemRow, Meta, SectionCard, StatCard, StatGrid, Thumb } from '../../../components/ui/Dashboard';
import { BookingStatusBadge } from '../../../components/bookings/BookingStatusBadge';
import { ListingCard } from '../../../components/listings/ListingCard';

function BookingItem({ b }: { b: BookingSummary }) {
  const left = b.status === 'requested' ? deadlineLabel(b.respondBy) : null;
  return (
    <li>
      <ItemRow href={`/customer/bookings/${b.id}`}
        thumb={<Thumb src={b.listing?.coverPhoto} size={64} fallback={<Calendar size={20} aria-hidden />} />}
        title={b.listing?.title ?? 'Booking'}
        subtitle={b.vendor?.businessName}
        meta={<>
          <Meta icon={<Calendar size={14} />}>{formatDateRange(b.startDate, b.endDate)}</Meta>
          <Meta icon={<Users size={14} />}>{b.guests.toLocaleString()} guest{b.guests === 1 ? '' : 's'}</Meta>
          {b.status === 'requested' && <Meta icon={<Clock size={14} />} tone="warning">{left ? `Reply ${left}` : 'Reply due'}</Meta>}
        </>}
        right={<BookingStatusBadge status={b.status} size="md" />} />
    </li>
  );
}

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const today = useMemo(() => todayInNairobi(), []);
  const bookings = useLoad(() => bookingsService.getMyBookings({ limit: 100 }), []);
  const saved = useLoad(() => customerService.getSaved() as Promise<{ data: unknown[] }>, []);
  const explore = useLoad(() => listingsService.getAll({ limit: 3, sortBy: 'popular' }), []);

  const all = bookings.data ?? [];
  const waiting = all.filter((b) => b.status === 'requested');
  const upcoming = all.filter((b) => b.status === 'accepted' && b.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const list = [...waiting, ...upcoming].slice(0, 4);
  const first = user?.fullName?.split(' ')[0];
  const fig = (n: number) => (bookings.data ? (n >= 100 ? '100+' : n) : '–');

  return (
    <div className="space-y-6">
      <HeroBanner title={first ? `Welcome back, ${first}` : 'Welcome back'}
        subtitle="Discover venues, caterers and event services, and send your next booking request.">
        <HeroLink href="/store"><Search size={16} aria-hidden /> Explore listings</HeroLink>
        <HeroLink href="/customer/bookings" tone="outline">My bookings</HeroLink>
      </HeroBanner>

      <StatGrid>
        <StatCard label="Upcoming" value={fig(upcoming.length)} icon={<Calendar size={20} />} tone="green" href="/customer/bookings" />
        <StatCard label="Awaiting reply" value={fig(waiting.length)} icon={<Clock size={20} />} tone="orange" href="/customer/bookings" />
        <StatCard label="Saved" value={saved.data ? saved.data.length : '–'} icon={<Heart size={20} />} tone="ink" href="/customer/saved" />
      </StatGrid>

      {bookings.error && <Notice tone="error" title="Could not load your bookings" action={<Button size="sm" variant="secondary" onClick={() => void bookings.reload()}>Retry</Button>} />}

      <SectionCard title="Upcoming bookings" viewAll={{ href: '/customer/bookings' }}>
        {bookings.loading && !bookings.data ? (
          <div className="space-y-3"><Skeleton className="h-[92px] w-full rounded-xl" /><Skeleton className="h-[92px] w-full rounded-xl" /></div>
        ) : list.length === 0 ? (
          <EmptyState icon={<Calendar size={20} />} title={all.length ? 'Nothing coming up' : 'No bookings yet'}
            action={<ButtonLink href="/store" variant="primary">Browse listings</ButtonLink>}>
            Send a request to a vendor; they reply within 24 hours and you pay them directly.
          </EmptyState>
        ) : (
          <ul className="space-y-3">{list.map((b) => <BookingItem key={b.id} b={b} />)}</ul>
        )}
      </SectionCard>

      {(explore.loading || (explore.data?.length ?? 0) > 0) && (
        <SectionCard title="Explore on LinkMart" viewAll={{ href: '/store', label: 'View all' }}>
          {explore.loading && !explore.data ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {(explore.data as Listing[]).slice(0, 3).map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </SectionCard>
      )}
    </div>
  );
}
