'use client';

// Saved listings. GET /users/me/saved (verified customers; listings that are no longer public
// are omitted by the server) and POST /users/me/saved/:listingId, which toggles.
// Prices are the vendor's display prices: LinkMart charges nothing for bookings.

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowUpRight, Calendar, Clock, Heart, MapPin } from 'lucide-react';
import { bookingsService, customerService } from '../../../lib/api/endpoints';
import type { ApiError } from '../../../lib/api/client';
import { useLoad } from '../../../lib/hooks/useLoad';
import { Card, EmptyState, Notice, Skeleton } from '../../../components/ui/Surface';
import { Button, ButtonLink, buttonClass } from '../../../components/ui/Button';
import { HeroBanner, HeroSearch, StatCard, StatGrid, Thumb } from '../../../components/ui/Dashboard';

interface SavedListing {
  id: string; title: string; slug: string; coverPhoto: string | null;
  location: { county?: string; area?: string } | null;
  pricingType: string; price: string | null; minPrice: string | null; maxPrice: string | null; currency: string | null;
}

const UNIT: Record<string, string> = { per_hour: 'per hour', per_day: 'per day', per_person: 'per person', package: 'per package' };

function priceLabel(l: SavedListing): string {
  if (l.pricingType === 'contact') return 'Price on request';
  const amount = l.price ?? l.minPrice;
  if (!amount) return 'Price on request';
  const n = Number(amount);
  if (!Number.isFinite(n)) return 'Price on request';
  return `${l.price ? '' : 'From '}${l.currency ?? 'KES'} ${n.toLocaleString('en-KE', { maximumFractionDigits: 0 })}${UNIT[l.pricingType] ? ` ${UNIT[l.pricingType]}` : ''}`;
}

export default function SavedListingsPage() {
  const { data, error, loading, reload, setData } = useLoad(() => customerService.getSaved() as Promise<{ data: SavedListing[] }>, []);
  const [removing, setRemoving] = useState<string | null>(null);
  const items = data ?? [];
  const bookings = useLoad(() => bookingsService.getMyBookings({ limit: 100 }), []);
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = items.filter((l) => !needle || l.title.toLowerCase().includes(needle)
    || [l.location?.area, l.location?.county].some((p) => p?.toLowerCase().includes(needle)));
  const sent = bookings.data ? (bookings.data.length >= 100 ? '100+' : bookings.data.length) : '–';
  const waiting = bookings.data ? bookings.data.filter((b) => b.status === 'requested').length : '–';

  const remove = async (l: SavedListing) => {
    if (removing) return;
    setRemoving(l.id);
    try {
      const res = await customerService.toggleSaved(l.id) as { data?: { saved?: boolean } };
      if (res.data?.saved) {
        // The toggle re-saved it (it had already been removed elsewhere): undo once more.
        await customerService.toggleSaved(l.id);
      }
      setData(items.filter((x) => x.id !== l.id));
      toast.success('Removed from saved');
    } catch (err) {
      toast.error((err as ApiError).message || 'Could not remove it. Please try again.');
    } finally {
      setRemoving(null);
    }
  };

  const verifyNeeded = error?.code === 'EMAIL_NOT_VERIFIED';

  return (
    <div className="space-y-6">
      <HeroBanner title="Saved" subtitle="Venues and services you’ve saved to come back to.">
        <HeroSearch value={q} onChange={setQ} placeholder="Search your saved listings…" label="Search saved listings" />
      </HeroBanner>

      <StatGrid>
        <StatCard label="Saved listings" value={data ? items.length : '–'} icon={<Heart size={20} />} tone="red" />
        <StatCard label="Booking requests sent" value={sent} icon={<Calendar size={20} />} tone="green" href="/customer/bookings" />
        <StatCard label="Awaiting reply" value={waiting} icon={<Clock size={20} />} tone="orange" href="/customer/bookings" />
      </StatGrid>

      {verifyNeeded ? (
        <Notice tone="warning" title="Verify your email to save listings"
          action={<ButtonLink href="/auth/verify-email?redirect=%2Fcustomer%2Fsaved" size="sm">Verify email</ButtonLink>} />
      ) : error ? (
        <Notice tone="error" title="Could not load your saved listings"
          action={<Button size="sm" variant="secondary" onClick={() => void reload()}>Retry</Button>} />
      ) : loading && !data ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : shown.length === 0 ? (
        <Card>
          <EmptyState icon={<Heart size={20} />} title={needle ? 'No saved listings match your search' : 'Nothing saved yet'}
            action={needle ? undefined : <ButtonLink href="/store" variant="primary">Browse listings</ButtonLink>}>
            {needle ? 'Try another name or place.' : 'Tap the heart on any listing to keep it here.'}
          </EmptyState>
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((l) => {
            const place = [l.location?.area, l.location?.county].filter(Boolean).join(', ');
            return (
              <li key={l.id} className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(3,2,7,0.04)] flex flex-col">
                <div className="flex gap-4">
                  <Link href={`/store/${l.id}`} className="no-underline" tabIndex={-1} aria-hidden><Thumb src={l.coverPhoto} size={88} /></Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                      <Link href={`/store/${l.id}`} className="flex-1 min-w-0 text-[16px] font-semibold text-text-primary no-underline hover:text-primary line-clamp-2">{l.title}</Link>
                      <button type="button" onClick={() => void remove(l)} disabled={removing === l.id}
                        aria-label={`Remove ${l.title} from saved`} title="Remove from saved"
                        className="shrink-0 -mt-1 -mr-1 w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error-bg disabled:opacity-50 transition-colors">
                        <Heart size={20} className="fill-current" aria-hidden />
                      </button>
                    </div>
                    {place && <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-text-secondary"><MapPin size={14} className="text-primary shrink-0" aria-hidden /> <span className="truncate">{place}</span></p>}
                    <p className="mt-1.5 text-[15px] font-bold text-text-primary tabular-nums">{priceLabel(l)}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border flex gap-2">
                  <ButtonLink href={`/store/${l.id}/book`} variant="primary" className="flex-1">Request to book</ButtonLink>
                  <Link href={`/store/${l.id}`} aria-label={`Open ${l.title}`} title="Open listing" className={buttonClass('secondary', 'md', 'w-10 !px-0')}>
                    <ArrowUpRight size={17} aria-hidden />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
