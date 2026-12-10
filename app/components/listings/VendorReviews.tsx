'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage, type ApiError } from '../../lib/api/client';
import { reviewsService } from '../../lib/api/endpoints';
import { useLoad } from '../../lib/hooks/useLoad';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/Dialog';
import { Badge, Card, EmptyState, Notice, Skeleton } from '../ui/Surface';

const PAGE_SIZE = 20;

export function VendorReviews({ listingId }: { listingId: string }) {
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const { data, error, loading, reload } = useLoad(
    () => reviewsService.getForListing(listingId, PAGE_SIZE, page * PAGE_SIZE), [listingId, page],
  );

  async function sendReply() {
    const value = reply.trim();
    if (!target || saving || value.length < 5 || value.length > 1000) return;
    setSaving(true);
    setReplyError(null);
    try {
      await reviewsService.addReply(target, value);
      toast.success('Reply posted');
      setTarget(null);
      await reload();
    } catch (err) {
      if ((err as ApiError | null)?.code === 'ALREADY_REPLIED') {
        setTarget(null);
        toast.error('This review already has a reply.');
        await reload();
      } else {
        setReplyError(errorMessage(err, 'Could not post your reply.'));
      }
    } finally {
      setSaving(false);
    }
  }

  const total = data?.stats.total ?? 0;
  const nextOffset = (page + 1) * PAGE_SIZE;

  return (
    <Card title="Customer reviews">
      {loading ? <Skeleton className="h-20" /> : error ? (
        <Notice tone="error" title={error.message} action={<Button size="sm" variant="secondary" onClick={() => void reload()}>Retry</Button>} />
      ) : data?.reviews.length ? (
        <ul className="divide-y divide-border">
          {data.reviews.map((review) => (
            <li key={review.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">{review.customer.fullName ?? 'Customer'}</p>
                <Badge>{review.rating} / 5</Badge>
              </div>
              {review.title && <p className="break-words text-sm font-semibold">{review.title}</p>}
              <p className="whitespace-pre-wrap break-words text-sm text-text-secondary">{review.body}</p>
              {review.vendorReply ? (
                <div className="rounded-xl bg-primary-subtle px-4 py-3 text-sm">
                  <p className="font-semibold">Your reply</p>
                  <p className="whitespace-pre-wrap break-words">{review.vendorReply}</p>
                </div>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => { setReply(''); setReplyError(null); setTarget(review.id); }}>Reply</Button>
              )}
            </li>
          ))}
        </ul>
      ) : <EmptyState title={page === 0 ? 'No customer reviews yet' : 'No reviews on this page'} />}
      {(page > 0 || total > PAGE_SIZE) && (
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="secondary" disabled={page === 0 || loading} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="secondary" disabled={loading || error !== null || nextOffset > 10_000 || nextOffset >= total} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
      {target && (
        <ConfirmDialog title="Reply to review" confirmLabel="Post reply" busy={saving} error={replyError}
          confirmDisabled={reply.trim().length < 5} onConfirm={() => void sendReply()} onClose={() => setTarget(null)}>
          <label htmlFor="vendor-review-reply" className="block font-semibold">Your public reply</label>
          <textarea id="vendor-review-reply" rows={4} maxLength={1000} value={reply} onChange={(event) => setReply(event.target.value)}
            className="mt-2 w-full rounded-xl border border-border-strong bg-card px-3 py-2 focus-visible:outline-primary" />
          <p className="text-xs">5 to 1,000 characters. You can reply once per review.</p>
        </ConfirmDialog>
      )}
    </Card>
  );
}
