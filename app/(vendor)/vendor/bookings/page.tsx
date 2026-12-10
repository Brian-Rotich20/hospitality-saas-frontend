'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { bookingsService } from '../../../lib/api/endpoints';
import type { ApiError } from '../../../lib/api/client';
import type { BookingStatus, BookingSummary } from '../../../lib/types/booking';
import {
  bookingErrorMessage, deadlineLabel, formatCalendarDate, vendorCanRespond,
} from '../../../lib/bookings/booking-ui';
import { ReasonDialog } from '../../../components/bookings/ReasonDialog';
import { BookingStatusBadge } from '../../../components/bookings/BookingStatusBadge';
import { Card, EmptyState, Notice, Skeleton } from '../../../components/ui/Surface';
import { Button, buttonClass } from '../../../components/ui/Button';
import { Pager } from '../../../components/admin/AdminList';
import { MAX_OFFSET } from '../../../lib/pagination';
import { HeroBanner, HeroSearch, Meta, PillTabs, Thumb } from '../../../components/ui/Dashboard';
import { Calendar, Clock, User, Users, Check, X, ChevronRight } from 'lucide-react';

const LIMIT = 25;

type Tab = 'all' | BookingStatus;
const TABS: { key: Tab; label: string }[] = [
  { key: 'all',       label: 'All' },
  { key: 'requested', label: 'Requests' },
  { key: 'accepted',  label: 'Accepted' },
  { key: 'completed', label: 'Completed' },
  { key: 'declined',  label: 'Declined' },
  { key: 'expired',   label: 'Expired' },
  { key: 'cancelled', label: 'Cancelled' },
];

const fmt = (d: string) => formatCalendarDate(d, 'd MMM yyyy');

// ─── Booking card ─────────────────────────────────────────────────────────────
function BookingRow({ booking, onAccept, onDecline, busy }: {
  booking: BookingSummary;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  busy: boolean;
}) {
  const canRespond = vendorCanRespond(booking);
  const deadline = booking.status === 'requested' ? deadlineLabel(booking.respondBy) : null;
  const urgent = canRespond && booking.respondBy && new Date(booking.respondBy).getTime() - Date.now() < 3 * 3600_000;

  return (
    <li className="bg-card border border-border rounded-xl p-4 shadow-[0_1px_3px_rgba(3,2,7,0.04)] flex flex-col gap-4 sm:flex-row sm:items-start">
      <Thumb src={booking.listing?.coverPhoto} size={64} fallback={<Calendar size={22} aria-hidden />} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="text-[15px] font-semibold text-text-primary truncate max-w-full">
            <Link href={`/vendor/bookings/${booking.id}`} className="no-underline text-inherit hover:text-primary">{booking.customer?.fullName || 'Customer'}</Link>
          </h2>
          <BookingStatusBadge status={booking.status} size="md" />
        </div>
        <p className="mt-1 text-[14px] text-primary truncate">{booking.listing?.title ?? 'Listing'}</p>
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-text-secondary">
          <Meta icon={<Calendar size={15} />}>{fmt(booking.startDate)}{booking.endDate !== booking.startDate ? ` – ${fmt(booking.endDate)}` : ''}</Meta>
          <Meta icon={<Users size={15} />}>{booking.guests.toLocaleString()} guest{booking.guests === 1 ? '' : 's'}</Meta>
          {deadline ? (
            <Meta icon={<Clock size={15} />} tone={urgent ? 'error' : 'warning'}>Respond {deadline}</Meta>
          ) : (
            <Meta icon={<User size={15} />}>Received {new Date(booking.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</Meta>
          )}
        </div>
      </div>
      <div className="flex flex-wrap sm:flex-col gap-2 sm:w-[150px] shrink-0">
        {canRespond && (
          <>
            <Button variant="primary" onClick={() => onAccept(booking.id)} disabled={busy} className="flex-1 sm:flex-none">
              <Check size={15} aria-hidden /> Accept
            </Button>
            <Button variant="secondary" onClick={() => onDecline(booking.id)} disabled={busy} className="flex-1 sm:flex-none !text-error">
              <X size={15} aria-hidden /> Decline
            </Button>
          </>
        )}
        <Link href={`/vendor/bookings/${booking.id}`} className={buttonClass(canRespond ? 'ghost' : 'secondary', 'md', 'flex-1 sm:flex-none')}>
          View details <ChevronRight size={15} aria-hidden />
        </Link>
      </div>
    </li>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function VendorBookingsPage() {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<string | null>(null);
  const inFlight = useRef(false);
  const request = useRef(0);

  const fetchBookings = useCallback(async (quiet = false) => {
    const sequence = ++request.current;
    if (!quiet) setLoading(true);
    setError(null);
    try {
      const res = await bookingsService.getVendorBookings({
        status: activeTab === 'all' ? undefined : activeTab, limit: LIMIT + 1, offset: page * LIMIT,
      });
      if (request.current !== sequence) return;
      const rows = Array.isArray(res.data) ? res.data : [];
      setBookings(rows.slice(0, LIMIT));
      setHasNext(rows.length > LIMIT && (page + 1) * LIMIT <= MAX_OFFSET);
    } catch (err) {
      if (request.current === sequence) setError(bookingErrorMessage(err, 'Could not load your bookings.'));
    } finally {
      if (request.current === sequence) setLoading(false);
    }
  }, [activeTab, page]);

  useEffect(() => { void fetchBookings(); }, [fetchBookings]);

  // Accepting declines any overlapping requests on the server, so re-fetch afterwards.
  const transition = async (id: string, call: () => Promise<unknown>, success: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setActionId(id);
    try {
      await call();
      toast.success(success);
      setDeclineTarget(null);
      await fetchBookings(true);
    } catch (err) {
      toast.error(bookingErrorMessage(err));
      const code = (err as ApiError).code;
      if (code === 'REQUEST_EXPIRED' || code === 'INVALID_TRANSITION' || code === 'DATES_UNAVAILABLE') {
        setDeclineTarget(null);
        await fetchBookings(true);
      }
    } finally {
      inFlight.current = false;
      setActionId(null);
    }
  };

  const handleAccept = (id: string) =>
    void transition(id, () => bookingsService.accept(id), 'Booking accepted. The customer has been notified.');
  const handleDeclineConfirm = (reason: string) => {
    if (declineTarget) void transition(declineTarget, () => bookingsService.decline(declineTarget, reason), 'Request declined');
  };

  const q = search.trim().toLowerCase();
  const filtered = bookings.filter(b =>
    (activeTab === 'all' || b.status === activeTab) &&
    (!q || b.listing?.title?.toLowerCase().includes(q) || b.customer?.fullName?.toLowerCase().includes(q)));

  return (
    <div className="space-y-5">
      {declineTarget && (
        <ReasonDialog
          title="Decline this request"
          description="The customer will see your reason. Declining frees the dates for other requests."
          placeholder="e.g. We are fully booked on those dates."
          confirmLabel="Decline request" busyLabel="Declining…"
          busy={actionId === declineTarget}
          onClose={() => setDeclineTarget(null)}
          onConfirm={handleDeclineConfirm}
        />
      )}

      <HeroBanner title="Bookings" subtitle="Respond to requests within 24 hours. Payment is arranged directly between you and the customer.">
        <HeroSearch value={search} onChange={setSearch} placeholder="Search by listing or customer name…" label="Search bookings" />
      </HeroBanner>

      <PillTabs label="Filter by status" value={activeTab} onChange={(value) => {
        if (inFlight.current || (value === activeTab && page === 0)) return;
        setLoading(true);
        setActiveTab(value);
        setPage(0);
      }} tabs={TABS} />

      {error && (
        <Notice tone="error" title={error} action={<Button size="sm" variant="secondary" onClick={() => void fetchBookings()}>Retry</Button>} />
      )}

      {loading ? (
        <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-[140px] w-full rounded-2xl" />)}</div>
      ) : !error && filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Calendar size={20} />} title={page === 0 && activeTab === 'all' && bookings.length === 0 ? 'No bookings yet' : 'No bookings found'}>
            {page === 0 && activeTab === 'all' && bookings.length === 0
              ? 'Requests from customers will appear here. Publish a listing to start receiving them.'
              : activeTab === 'requested' ? 'No requests waiting for a reply.' : 'Try a different filter or search.'}
          </EmptyState>
        </Card>
      ) : (
        <>
          <ul className="space-y-3">
            {filtered.map(booking => (
              <BookingRow key={booking.id} booking={booking} onAccept={handleAccept}
                onDecline={(id) => setDeclineTarget(id)} busy={actionId !== null} />
            ))}
          </ul>
        </>
      )}
      {!loading && !error && <Pager page={page} hasNext={hasNext} onPage={(value) => {
        if (inFlight.current) return;
        setLoading(true);
        setPage(value);
      }} shown={bookings.length} />}
    </div>
  );
}
