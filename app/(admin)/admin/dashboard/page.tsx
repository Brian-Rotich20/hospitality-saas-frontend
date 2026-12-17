'use client';

// Admin overview: what needs a person, and whether the platform is healthy. There is no
// count endpoint and lists return at most 100 rows, so a full page is shown as "100+".

import { CalendarClock, Flag, Receipt, Store } from 'lucide-react';
import { adminModerationService, adminOperationsService, adminService } from '../../../lib/api/endpoints';
import { useLoad } from '../../../lib/hooks/useLoad';
import { Badge, Notice, Skeleton } from '../../../components/ui/Surface';
import { HeroBanner, HeroLink, SectionCard, StatCard, StatGrid } from '../../../components/ui/Dashboard';
import { Button } from '../../../components/ui/Button';

const CAP = 100;
const capped = (n: number) => (n >= CAP ? `${CAP}+` : String(n));

interface Health {
  database: boolean; redis: boolean; alive: boolean;
  outbox: { pending: number; deadLettered: number; oldestPendingAt: string | null };
  payments: { awaitingReview: number; unprocessedProviderEvents: number };
}

export default function AdminDashboardPage() {
  const health = useLoad(() => adminOperationsService.health() as unknown as Promise<{ data: Health }>, []);
  const requests = useLoad(() => adminService.getAllBookings({ status: 'requested', limit: CAP }) as Promise<{ data: unknown[] }>, []);
  const suspended = useLoad(() => adminService.getAllVendors({ status: 'suspended', limit: CAP }) as unknown as Promise<{ data: unknown[] }>, []);
  const reports = useLoad(() => adminModerationService.reports(), []);
  const h = health.data;

  const reportCount = reports.data ? new Set(reports.data.map((r) => r.message.id)).size : null;
  const toReview = h ? h.payments.awaitingReview : null;
  const anyError = health.error || requests.error || suspended.error || reports.error;
  const healthy = h ? h.database && h.redis && h.alive && h.outbox.deadLettered === 0 : null;

  return (
    <div className="space-y-5">
      <HeroBanner title="Platform overview"
        subtitle={healthy === null ? 'What needs attention across LinkMart today.'
          : healthy ? 'All systems are running. Here is what needs a person today.'
          : 'Something in the system needs attention: see System below.'}>
        <HeroLink href="/admin/vendors">Vendors</HeroLink>
        <HeroLink href="/admin/bookings" tone="outline">Bookings</HeroLink>
      </HeroBanner>

      {anyError && (
        <Notice tone="error" title="Some figures couldn’t be loaded"
          action={<Button size="sm" variant="secondary" onClick={() => { void health.reload(); void requests.reload(); void suspended.reload(); void reports.reload(); }}>Retry</Button>} />
      )}

      <StatGrid cols={4}>
        <StatCard label="Payments to review" value={toReview ?? '–'} icon={<Receipt size={20} />} tone={toReview ? 'red' : 'green'} href="/admin/payments" />
        <StatCard label="Reported messages" value={reportCount ?? '–'} icon={<Flag size={20} />} tone={reportCount ? 'orange' : 'green'} href="/admin/messages" />
        <StatCard label="Awaiting a vendor" value={requests.data ? capped(requests.data.length) : '–'} icon={<CalendarClock size={20} />} tone="ink" href="/admin/bookings" />
        <StatCard label="Suspended vendors" value={suspended.data ? capped(suspended.data.length) : '–'} icon={<Store size={20} />} tone="ink" href="/admin/vendors" />
      </StatGrid>

      <SectionCard title="System" viewAll={{ href: '/admin/operations', label: 'Operations' }}>
        {!h ? <Skeleton className="h-24 w-full" /> : (
          <ul className="divide-y divide-border text-[14px]">
            <li className="flex justify-between py-2.5 first:pt-0"><span>Database</span>{h.database ? <Badge tone="success" dot>OK</Badge> : <Badge tone="error" dot>Down</Badge>}</li>
            <li className="flex justify-between py-2.5"><span>Redis</span>{h.redis ? <Badge tone="success" dot>OK</Badge> : <Badge tone="error" dot>Down</Badge>}</li>
            <li className="flex justify-between py-2.5"><span>Background worker</span>{h.alive ? <Badge tone="success" dot>Running</Badge> : <Badge tone="error" dot>Not running</Badge>}</li>
            <li className="flex justify-between py-2.5"><span>Emails waiting</span><span className="tabular-nums font-semibold">{h.outbox.pending}</span></li>
            <li className="flex justify-between py-2.5 last:pb-0"><span>Emails failed</span>{h.outbox.deadLettered > 0 ? <Badge tone="error">{h.outbox.deadLettered}</Badge> : <span className="tabular-nums font-semibold">0</span>}</li>
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
