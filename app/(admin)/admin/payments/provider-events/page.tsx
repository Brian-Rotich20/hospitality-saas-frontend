'use client';

import { useState } from 'react';
import { FilterTabs, LoadState, PAGE_SIZE, Pager } from '../../../../components/admin/AdminList';
import { ProviderEventsTable } from '../../../../components/admin/ProviderEventsTable';
import { Card, PageHeader } from '../../../../components/ui/Surface';
import { adminBillingService } from '../../../../lib/api/endpoints';
import { useLoad } from '../../../../lib/hooks/useLoad';

type Filter = 'all' | 'unmatched' | 'unprocessed';

export default function ProviderEventsPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(0);
  const { data, loading, error, reload } = useLoad(() => adminBillingService.providerEvents({
    state: filter === 'all' ? undefined : filter, limit: PAGE_SIZE + 1, offset: page * PAGE_SIZE,
  }), [filter, page]);
  const rows = (data ?? []).slice(0, PAGE_SIZE);

  return (
    <div>
      <PageHeader title="Provider events" back={{ href: '/admin/payments', label: 'All payments' }} />
      <FilterTabs label="Filter provider events" value={filter} onChange={(value) => { setFilter(value); setPage(0); }}
        options={[{ value: 'all', label: 'All' }, { value: 'unmatched', label: 'Unmatched' }, { value: 'unprocessed', label: 'Unprocessed' }]} />
      <Card padded={false}>
        <LoadState loading={loading} error={error} onRetry={() => void reload()} empty={!rows.length} emptyTitle="No matching events">
          <ProviderEventsTable events={rows} showAttempt />
        </LoadState>
        {!loading && !error && <Pager page={page} onPage={setPage} shown={rows.length} hasNext={rows.length < (data?.length ?? 0) && (page + 1) * PAGE_SIZE <= 10_000} />}
      </Card>
    </div>
  );
}
