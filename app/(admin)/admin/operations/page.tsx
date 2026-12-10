'use client';

import { useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { FilterTabs, LoadState, PAGE_SIZE, Pager } from '../../../components/admin/AdminList';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/Dialog';
import { Card, PageHeader, Table } from '../../../components/ui/Surface';
import { errorMessage } from '../../../lib/api/client';
import { operationsService, type OutboxState, type QueueName } from '../../../lib/api/operations';
import { formatTimestamp } from '../../../lib/bookings/booking-ui';
import { useLoad } from '../../../lib/hooks/useLoad';

type View = 'jobs' | 'outbox' | 'audit';
const VIEW_LABEL: Record<View, string> = { jobs: 'Failed jobs', outbox: 'Email delivery', audit: 'Audit history' };
const fieldClass = 'rounded-xl border border-border-strong bg-card px-3 py-2 text-sm focus-visible:outline-primary';

interface Row {
  key: string;
  name: string;
  reference: string | null;
  at: string;
  detail: ReactNode;
  retry?: () => Promise<unknown>;
}

export default function AdminOperationsPage() {
  const [view, setView] = useState<View>('jobs');

  return (
    <div>
      <PageHeader title="Operations" back={{ href: '/admin/dashboard', label: 'Platform overview' }} />
      <FilterTabs label="Operations view" value={view} onChange={setView}
        options={[{ value: 'jobs', label: VIEW_LABEL.jobs }, { value: 'outbox', label: VIEW_LABEL.outbox }, { value: 'audit', label: VIEW_LABEL.audit }]} />
      <OperationsList key={view} view={view} />
    </div>
  );
}

function OperationsList({ view }: { view: View }) {
  const [page, setPage] = useState(0);
  const [queue, setQueue] = useState<QueueName>('bookings');
  const [outboxState, setOutboxState] = useState<OutboxState>('failed');
  const [auditFilter, setAuditFilter] = useState({ entityType: '', entityId: '', action: '' });
  const [target, setTarget] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const retryLabel = view === 'jobs' ? 'Retry job' : 'Retry email';

  const { data, loading, error, reload } = useLoad(async (): Promise<{ data: Row[] }> => {
    const params = { limit: PAGE_SIZE + 1, offset: page * PAGE_SIZE };
    if (view === 'jobs') {
      const { data } = await operationsService.failedJobs(queue, params);
      return { data: data.map((job) => ({
        key: job.id ?? `${job.name}-${job.createdAt}`, name: job.name, reference: job.id, at: job.finishedAt ?? job.createdAt,
        detail: <><p>{job.attemptsMade} / {job.maxAttempts} attempts</p>{job.failedReason && <p>{job.failedReason}</p>}</>,
        retry: job.id ? () => operationsService.retryJob(queue, job.id!) : undefined,
      })) };
    }
    if (view === 'outbox') {
      const { data } = await operationsService.outbox(outboxState, params);
      return { data: data.map((entry) => ({
        key: entry.id, name: entry.topic, reference: entry.id, at: entry.failedAt ?? entry.createdAt,
        detail: <><p>{entry.attempts} attempts · {entry.deliveredCount} delivered</p>{entry.lastError && <p>{entry.lastError}</p>}</>,
        retry: entry.failedAt ? () => operationsService.retryOutbox(entry.id) : undefined,
      })) };
    }
    const { data } = await operationsService.audit({
      ...params, entityType: auditFilter.entityType || undefined, entityId: auditFilter.entityId || undefined, action: auditFilter.action || undefined,
    });
    return { data: data.map((entry) => ({
      key: entry.id, name: entry.action, reference: entry.entityId, at: entry.createdAt,
      detail: <><p>{entry.entityType} · {entry.actorType}</p>{entry.actorUserId && <p>Actor {entry.actorUserId}</p>}</>,
    })) };
  }, [view, page, queue, outboxState, auditFilter]);

  async function retry() {
    if (!target?.retry || busy) return;
    setBusy(true);
    setRetryError(null);
    try {
      await target.retry();
      toast.success(view === 'jobs' ? 'Job queued for retry' : 'Email queued for retry');
      setTarget(null);
      await reload();
    } catch (err) {
      setRetryError(errorMessage(err, 'Could not queue the retry.'));
    } finally {
      setBusy(false);
    }
  }

  const rows = (data ?? []).slice(0, PAGE_SIZE);

  return (
    <div className="space-y-4">
      {view === 'jobs' && <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">Queue
        <select className={fieldClass} value={queue} onChange={(event) => { setQueue(event.target.value as QueueName); setPage(0); }}>
          <option value="bookings">Bookings</option><option value="scheduler">Scheduler</option>
        </select>
      </label>}
      {view === 'outbox' && <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">Delivery state
        <select className={fieldClass} value={outboxState} onChange={(event) => { setOutboxState(event.target.value as OutboxState); setPage(0); }}>
          <option value="failed">Failed</option><option value="pending">Pending</option><option value="retrying">Retrying</option>
        </select>
      </label>}
      {view === 'audit' && (
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          setAuditFilter({ entityType: String(fields.get('entityType') ?? '').trim(), entityId: String(fields.get('entityId') ?? '').trim(), action: String(fields.get('action') ?? '').trim() });
          setPage(0);
        }}>
          <label className="grid gap-1 text-sm font-semibold">Entity type<input className={fieldClass} name="entityType" maxLength={50} /></label>
          <label className="grid gap-1 text-sm font-semibold">Entity ID<input className={fieldClass} name="entityId" maxLength={100} /></label>
          <label className="grid gap-1 text-sm font-semibold">Action<input className={fieldClass} name="action" maxLength={100} /></label>
          <Button type="submit" variant="secondary">Apply filters</Button>
        </form>
      )}
      <Card padded={false}>
        <LoadState loading={loading} error={error} onRetry={() => void reload()} empty={!rows.length} emptyTitle="No matching entries">
          <Table label={VIEW_LABEL[view]}>
            <thead><tr><th>Entry</th><th>Date</th><th>Details</th>{view !== 'audit' && <th><span className="sr-only">Actions</span></th>}</tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.key}>
                <td><p className="font-semibold">{row.name}</p>{row.reference && <p className="text-xs text-text-secondary">{row.reference}</p>}</td>
                <td className="whitespace-nowrap">{formatTimestamp(row.at)}</td>
                <td className="min-w-40 max-w-sm break-words text-sm text-text-secondary">{row.detail}</td>
                {view !== 'audit' && <td>{row.retry && <Button size="sm" variant="secondary" disabled={loading} onClick={() => { setRetryError(null); setTarget(row); }}>{retryLabel}</Button>}</td>}
              </tr>
            ))}</tbody>
          </Table>
        </LoadState>
        {!loading && !error && <Pager page={page} shown={rows.length} onPage={setPage} hasNext={(data?.length ?? 0) > PAGE_SIZE && (page + 1) * PAGE_SIZE <= 10_000} />}
      </Card>
      {target && <ConfirmDialog title={retryLabel} confirmLabel={retryLabel} busy={busy} error={retryError}
        onConfirm={() => void retry()} onClose={() => setTarget(null)}>
        <p>{target.name}</p>
        {target.reference && <p className="break-all">{target.reference}</p>}
      </ConfirmDialog>}
    </div>
  );
}
