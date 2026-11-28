'use client';

// Vendor home, phone first: what needs a reply now (soonest deadline first), what is coming
// up, and the few facts worth glancing at. Every figure comes from the API:
// GET /bookings/vendor/pending, /bookings/vendor?status=accepted, /listings/me, /vendors/me.

import { useMemo } from 'react';
import Link from 'next/link';
import { Calendar, CalendarCheck, Clock, LayoutList, MessageSquare, Plus, Users } from 'lucide-react';
import { bookingsService, listingsService, vendorsService } from '../../../lib/api/endpoints';
import { useLoad } from '../../../lib/hooks/useLoad';
import { useConversations, isUnread, useSeen } from '../../../lib/messaging/unread';
import { deadlineLabel, formatDateRange, todayInNairobi } from '../../../lib/bookings/booking-ui';
import type { BookingSummary } from '../../../lib/types/booking';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Surface';
import { Button } from '../../../components/ui/Button';
import { HeroBanner, HeroLink, ItemRow, Meta, SectionCard, StatCard, StatGrid, Thumb } from '../../../components/ui/Dashboard';
import { BookingStatusBadge } from '../../../components/bookings/BookingStatusBadge';

interface VendorMe { businessName?: string; profileComplete?: boolean; missing?: string[] }
interface MyListing { id: string; status: string }

const MISSING_LABEL: Record<string, string> = { logo: 'a logo', 'phone number': 'a phone number', 'business email': 'a business email', 'WhatsApp number': 'a WhatsApp number', 'business name': 'a business name' };

function BookingRow({ b, deadline }: { b: BookingSummary; deadline?: boolean }) {
  const left = deadline ? deadlineLabel(b.respondBy) : null;
  const urgent = deadline && b.respondBy && new Date(b.respondBy).getTime() - Date.now() < 3 * 3600_000;
  return (
    <li>
      <ItemRow href={`/vendor/bookings/${b.id}`}
        thumb={<Thumb src={b.listing?.coverPhoto} size={52} fallback={<Calendar size={18} aria-hidden />} />}
        title={b.customer?.fullName || 'Customer'}
        subtitle={b.listing?.title}
        meta={<>
          <Meta icon={<Calendar size={14} />}>{formatDateRange(b.startDate, b.endDate)}</Meta>
          <Meta icon={<Users size={14} />}>{b.guests.toLocaleString()} guest{b.guests === 1 ? '' : 's'}</Meta>
          {deadline && <Meta icon={<Clock size={14} />} tone={urgent ? 'error' : 'warning'}>{left ? `Reply ${left}` : 'Due now'}</Meta>}
        </>}
        right={<BookingStatusBadge status={b.status} size="md" />} />
    </li>
  );
}

export default function VendorDashboardPage() {
  const today = useMemo(() => todayInNairobi(), []);
  const pending = useLoad(() => bookingsService.getPending(), []);
  const accepted = useLoad(() => bookingsService.getVendorBookings({ status: 'accepted', limit: 100 }), []);
  const listings = useLoad(() => listingsService.getMyListings() as unknown as Promise<{ data: MyListing[] }>, []);
  const me = useLoad(() => vendorsService.getProfile() as unknown as Promise<{ data: VendorMe }>, []);
  const inbox = useConversations(true, 60_000);
  const seen = useSeen();

  const requests = pending.data ?? [];
  const upcoming = (accepted.data ?? []).filter((b) => b.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const live = (listings.data ?? []).filter((l) => l.status === 'active').length;
  const total = (listings.data ?? []).filter((l) => l.status !== 'deleted').length;
  const unread = (inbox.items ?? []).filter((c) => isUnread(c, seen)).length;
  const missing = me.data?.missing ?? [];
  const anyError = pending.error || accepted.error || listings.error;

  const greeting = me.data?.businessName ? `Welcome back, ${me.data.businessName}` : 'Welcome back';
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Nairobi' }).format(new Date());
  const fig = (ok: unknown, v: string | number) => (ok ? v : '–');

  return (
    <div className="space-y-5">
      <HeroBanner title={greeting}
        subtitle={pending.loading && !pending.data ? date
          : requests.length ? `${date} · ${requests.length} request${requests.length === 1 ? '' : 's'} waiting for your reply.`
          : `${date} · You’re up to date with requests.`}>
        <HeroLink href="/vendor/listings/new" tone="brand"><Plus size={16} aria-hidden /> New listing</HeroLink>
        <HeroLink href="/vendor/bookings" tone="outline">All bookings</HeroLink>
      </HeroBanner>

      {anyError && (
        <Notice tone="error" title="Some of your dashboard couldn’t be loaded"
          action={<Button size="sm" variant="secondary" onClick={() => { void pending.reload(); void accepted.reload(); void listings.reload(); }}>Retry</Button>} />
      )}

      {missing.length > 0 && (
        <Notice tone="info" title="Finish your business profile"
          action={<Link href="/vendor/settings/profile" className="text-[13px] font-semibold underline whitespace-nowrap">Add details</Link>}>
          Add {new Intl.ListFormat('en', { type: 'conjunction' }).format(missing.map((m) => MISSING_LABEL[m] ?? m))} so customers can recognise and reach you.
        </Notice>
      )}

      <StatGrid cols={4}>
        <StatCard label="Requests to answer" value={fig(pending.data, requests.length)} icon={<Clock size={20} />} tone="orange" href="/vendor/bookings" />
        <StatCard label="Upcoming bookings" value={fig(accepted.data, accepted.data && accepted.data.length >= 100 ? '100+' : upcoming.length)} icon={<CalendarCheck size={20} />} tone="green" href="/vendor/bookings" />
        <StatCard label="Listings live" value={fig(listings.data, `${live}/${total}`)} icon={<LayoutList size={20} />} tone="ink" href="/vendor/listings" />
        <StatCard label="Unread messages" value={fig(inbox.items, unread)} icon={<MessageSquare size={20} />} tone={unread ? 'red' : 'ink'} href="/messages" />
      </StatGrid>

      <SectionCard title="Waiting for your reply" description="Requests expire if you don’t accept or decline within 24 hours."
        viewAll={requests.length > 0 ? { href: '/vendor/bookings' } : undefined}>
        {pending.loading && !pending.data ? <div className="space-y-3"><Skeleton className="h-[92px] w-full rounded-xl" /><Skeleton className="h-[92px] w-full rounded-xl" /></div>
          : requests.length === 0 ? <EmptyState icon={<Clock size={20} />} title="You’re up to date">New booking requests will appear here.</EmptyState>
          : <ul className="space-y-3">{requests.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} deadline />)}</ul>}
      </SectionCard>

      <SectionCard title="Coming up" viewAll={upcoming.length > 0 ? { href: '/vendor/bookings' } : undefined}>
        {accepted.loading && !accepted.data ? <Skeleton className="h-[92px] w-full rounded-xl" />
          : upcoming.length === 0 ? <EmptyState icon={<CalendarCheck size={20} />} title="No upcoming bookings">Accepted bookings appear here until they’re over.</EmptyState>
          : <ul className="space-y-3">{upcoming.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} />)}</ul>}
      </SectionCard>
    </div>
  );
}
