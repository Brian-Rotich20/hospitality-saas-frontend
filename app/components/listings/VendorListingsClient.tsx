'use client';

// The vendor's listings: banner with search and actions, live/draft/paused figures, status
// tabs with counts, and one card per listing with view, edit, publish/pause and delete.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Download, Eye, FileText, LayoutList, MapPin, Package, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { listingsService } from '../../lib/api/endpoints';
import type { Listing, ListingStatus } from '../../lib/types/listing';
import { listingPrice } from '../../lib/listings/price';
import { publishErrorToast } from '../../lib/listings/publish';
import { Card, EmptyState } from '../ui/Surface';
import { Button, ButtonLink, buttonClass } from '../ui/Button';
import { ConfirmDialog } from '../ui/Dialog';
import { HeroBanner, HeroLink, HeroSearch, Meta, PillTabs, StatCard, StatGrid, Thumb } from '../ui/Dashboard';

type Filter = 'all' | 'active' | 'draft' | 'paused';

const STATUS: Record<string, { label: string; chip: string }> = {
  active: { label: 'Live',   chip: 'bg-primary-subtle text-primary border-[#B9DFC3]' },
  draft:  { label: 'Draft',  chip: 'bg-surface-muted text-text-secondary border-border' },
  paused: { label: 'Paused', chip: 'bg-warning-bg text-warning border-warning-border' },
};

export function VendorListingsClient({ initialListings }: { initialListings: Listing[] }) {
  const [listings, setListings] = useState<Listing[]>(initialListings.filter((l) => l.status !== 'deleted'));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [actionId, setActionId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  const counts = useMemo(() => ({
    all: listings.length,
    active: listings.filter((l) => l.status === 'active').length,
    draft: listings.filter((l) => l.status === 'draft').length,
    paused: listings.filter((l) => l.status === 'paused').length,
  }), [listings]);

  const needle = search.trim().toLowerCase();
  const filtered = listings.filter((l) => (filter === 'all' || l.status === filter) && (!needle || l.title.toLowerCase().includes(needle)));

  const handleToggle = async (l: Listing) => {
    const next: ListingStatus = l.status === 'active' ? 'paused' : 'active';
    setActionId(l.id);
    try {
      await listingsService.updateStatus(l.id, next as 'active' | 'paused');
      setListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: next } : x)));
      toast.success(`Listing ${next === 'active' ? 'published' : 'paused'}`);
    } catch (err) {
      if (next === 'active') publishErrorToast(err);
      else toast.error('Could not pause the listing. Please try again.');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionId(id);
    try {
      await listingsService.delete(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
      toast.success('Listing deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Could not delete the listing. Please try again.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      {deleteTarget && (
        <ConfirmDialog title="Delete listing?" confirmLabel="Delete" busyLabel="Deleting…" tone="danger"
          busy={actionId === deleteTarget.id} onConfirm={() => void handleDelete(deleteTarget.id)} onClose={() => setDeleteTarget(null)}>
          “{deleteTarget.title}” will be removed from LinkMart. This cannot be undone.
        </ConfirmDialog>
      )}

      <HeroBanner title="My listings" subtitle="Manage your venues and services, and what customers see.">
        <HeroLink href="/vendor/listings/new" tone="brand"><Plus size={16} aria-hidden /> New listing</HeroLink>
        {/* A plain download link: the browser fetches the CSV through the same-origin API. */}
        <a href="/api/vendor/leads/export" download className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-[14px] font-semibold no-underline border border-white/50 text-white hover:bg-white/10 transition-colors">
          <Download size={16} aria-hidden /> Export leads
        </a>
      </HeroBanner>

      <StatGrid>
        <StatCard label="Live" value={counts.active} icon={<LayoutList size={20} />} tone="green" />
        <StatCard label="Drafts" value={counts.draft} icon={<FileText size={20} />} tone="ink" />
        <StatCard label="Paused" value={counts.paused} icon={<Pause size={20} />} tone="orange" />
      </StatGrid>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex-1 min-w-0">
          <PillTabs label="Filter by status" value={filter} onChange={setFilter}
            tabs={[
              { key: 'all', label: 'All', count: counts.all },
              { key: 'active', label: 'Live', count: counts.active },
              { key: 'draft', label: 'Drafts', count: counts.draft },
              { key: 'paused', label: 'Paused', count: counts.paused },
            ]} />
        </div>
        <div className="lg:w-[280px] lg:pb-3">
          <label htmlFor="listing-search" className="sr-only">Search listings</label>
          <input id="listing-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listings…"
            className="w-full h-10 rounded-xl border border-border bg-card px-3.5 text-[14px] outline-none focus:border-primary" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Package size={20} />} title={listings.length === 0 ? 'No listings yet' : 'No results found'}
            action={listings.length === 0 ? <ButtonLink href="/vendor/listings/new" variant="primary">Create your first listing</ButtonLink> : undefined}>
            {listings.length === 0 ? 'Create your first listing to start receiving booking requests.' : 'Try a different search or filter.'}
          </EmptyState>
        </Card>
      ) : (
        <ul className="space-y-4">
          {filtered.map((l) => {
            const st = STATUS[l.status] ?? STATUS.draft;
            const price = listingPrice(l);
            const place = [l.location?.area, l.location?.county].filter(Boolean).join(', ');
            const busy = actionId === l.id;
            return (
              <li key={l.id} className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(3,2,7,0.04)] flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex gap-4 min-w-0 flex-1">
                  <Thumb src={l.photos?.[0] ?? l.coverPhoto} size={80} fallback={<Package size={22} aria-hidden />} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <Link href={`/vendor/listings/${l.id}`} className="text-[16px] font-semibold text-text-primary no-underline hover:text-primary truncate max-w-full">{l.title}</Link>
                      <span className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[12px] font-semibold ${st.chip}`}>{st.label}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-text-secondary">
                      {place && <Meta icon={<MapPin size={14} />}>{place}</Meta>}
                      {l.category?.name && <span>{l.category.name}</span>}
                    </div>
                    <p className="mt-1.5 text-[15px] font-bold text-text-primary tabular-nums">
                      {price ? <>{price.from && 'From '}{price.amount}{price.unit && <span className="text-[13px] font-medium text-text-secondary"> {price.unit}</span>}</> : 'Price on request'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end shrink-0">
                  <Link href={`/store/${l.id}`} title="View public page" aria-label={`View public page for ${l.title}`} className={buttonClass('secondary', 'md', 'w-10 !px-0')}>
                    <Eye size={16} aria-hidden />
                  </Link>
                  <Link href={`/vendor/listings/${l.id}/edit`} title="Edit" className={buttonClass('secondary', 'md')}>
                    <Pencil size={15} aria-hidden /> Edit
                  </Link>
                  <Button variant={l.status === 'active' ? 'secondary' : 'primary'} onClick={() => void handleToggle(l)} disabled={busy}
                    title={l.status === 'active' ? 'Pause' : 'Publish'}>
                    {l.status === 'active' ? <><Pause size={15} aria-hidden /> Pause</> : <><Play size={15} aria-hidden /> Publish</>}
                  </Button>
                  <Button variant="ghost" onClick={() => setDeleteTarget(l)} disabled={busy} title="Delete" aria-label={`Delete ${l.title}`} className="w-10 !px-0 !text-error hover:!bg-error-bg">
                    <Trash2 size={16} aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
