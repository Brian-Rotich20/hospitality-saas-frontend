'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FilterTabs, LoadState, PAGE_SIZE, Pager } from '../../../components/admin/AdminList';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/Dialog';
import { Badge, Card, PageHeader } from '../../../components/ui/Surface';
import { errorMessage } from '../../../lib/api/client';
import { reviewsService } from '../../../lib/api/endpoints';
import { formatTimestamp } from '../../../lib/bookings/booking-ui';
import { useLoad } from '../../../lib/hooks/useLoad';
import { MAX_OFFSET } from '../../../lib/pagination';
import type { AdminReview } from '../../../lib/types/review';

type Filter = 'all' | 'visible' | 'hidden';

export default function AdminReviewsPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<AdminReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, error, loading, reload } = useLoad(() => reviewsService.adminList({
    visibility: filter, limit: PAGE_SIZE + 1, offset: page * PAGE_SIZE,
  }), [filter, page]);
  const rows = (data ?? []).slice(0, PAGE_SIZE);

  async function updateVisibility() {
    if (!target || busy) return;
    setBusy(true);
    setActionError(null);
    try {
      await reviewsService.setVisibility(target.id, !target.isVisible);
      toast.success(target.isVisible ? 'Review hidden' : 'Review restored');
      setTarget(null);
      await reload();
    } catch (err) {
      setActionError(errorMessage(err, 'Could not change review visibility.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Listing reviews" description="Manage reviews that appear on LinkMart listings." />
      <FilterTabs label="Review visibility" value={filter} onChange={(value) => { setFilter(value); setPage(0); }}
        options={[{ value: 'all', label: 'All reviews' }, { value: 'visible', label: 'Visible' }, { value: 'hidden', label: 'Hidden' }]} />
      <Card padded={false}>
        <LoadState loading={loading} error={error} empty={rows.length === 0} onRetry={() => void reload()} emptyTitle="No reviews on this page">
          <ul className="divide-y divide-border">
            {rows.map((review) => (
              <li key={review.id} className="space-y-2 px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link className="break-words font-semibold text-primary underline underline-offset-2" href={'/store/' + review.listingId + '#reviews'}>{review.listing.title}</Link>
                    <p className="mt-1 text-xs text-text-secondary">{review.customer.fullName ?? 'Customer'} · {formatTimestamp(review.createdAt)}</p>
                  </div>
                  <div className="flex gap-2"><Badge>{review.rating} / 5</Badge><Badge tone={review.isVisible ? 'success' : 'warning'}>{review.isVisible ? 'Visible' : 'Hidden'}</Badge></div>
                </div>
                {review.title && <p className="break-words text-sm font-semibold">{review.title}</p>}
                <p className="whitespace-pre-wrap break-words text-sm text-text-secondary">{review.body}</p>
                {review.vendorReply && <p className="whitespace-pre-wrap break-words rounded-xl bg-page p-3 text-sm"><strong>Vendor reply</strong><br />{review.vendorReply}</p>}
                <Button size="sm" variant="secondary" disabled={loading} onClick={() => { setActionError(null); setTarget(review); }}>
                  {review.isVisible ? 'Hide review' : 'Restore review'}
                </Button>
              </li>
            ))}
          </ul>
        </LoadState>
        {!loading && !error && <Pager page={page} shown={rows.length} onPage={setPage} hasNext={(data?.length ?? 0) > PAGE_SIZE && (page + 1) * PAGE_SIZE <= MAX_OFFSET} />}
      </Card>
      {target && <ConfirmDialog title={target.isVisible ? 'Hide this review?' : 'Restore this review?'}
        confirmLabel={target.isVisible ? 'Hide review' : 'Restore review'} tone={target.isVisible ? 'danger' : 'primary'}
        busy={busy} error={actionError} onConfirm={() => void updateVisibility()} onClose={() => setTarget(null)}>
        <p>This changes whether the review and its rating appear on the listing.</p>
      </ConfirmDialog>}
    </div>
  );
}
