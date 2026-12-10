'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { errorMessage } from '../../lib/api/client';
import { reviewsService } from '../../lib/api/endpoints';
import { useAuth } from '../../lib/auth/auth.context';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/Dialog';

export function ReviewModeration({ reviewId }: { reviewId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user?.role !== 'admin') return null;

  const toastId = `hidden-review-${reviewId}`;

  function showUndo(message: string) {
    toast.custom(() => (
      <div role="status" className="max-w-[min(26rem,92vw)] rounded-xl border border-border bg-card p-3 shadow-lg">
        <p className="text-sm font-medium">{message}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => void restore()}>Restore review</Button>
          <Button size="sm" variant="ghost" onClick={() => toast.dismiss(toastId)}>Dismiss</Button>
        </div>
      </div>
    ), { id: toastId, duration: Infinity });
  }

  async function restore() {
    toast.loading('Restoring review…', { id: toastId });
    try {
      await reviewsService.setVisibility(reviewId, true);
      toast.success('Review restored', { id: toastId });
      router.refresh();
    } catch (err) {
      showUndo(errorMessage(err, 'Could not restore the review.'));
    }
  }

  async function hide() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await reviewsService.setVisibility(reviewId, false);
      setConfirming(false);
      showUndo('Review hidden');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, 'Could not hide the review.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3">
      <Button size="sm" variant="secondary" onClick={() => { setError(null); setConfirming(true); }}>Hide review</Button>
      {confirming && <ConfirmDialog title="Hide this review?" confirmLabel="Hide review" tone="danger" busy={busy} error={error}
        onConfirm={() => void hide()} onClose={() => setConfirming(false)}>
        <p>The review will disappear from the public listing and its rating will be removed from the listing average.</p>
      </ConfirmDialog>}
    </div>
  );
}
