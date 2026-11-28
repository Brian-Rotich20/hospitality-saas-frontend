'use client';

// Admin overview: what needs a person, and whether the platform is healthy. There is no
// count endpoint and lists return at most 100 rows, so a full page is shown as "100+".

import Link from 'next/link';
import { CalendarClock, Flag, Receipt, Store, Activity } from 'lucide-react';
import { adminBillingService, adminModerationService, adminOperationsService, adminService } from '../../../lib/api/endpoints';
import { useLoad } from '../../../lib/hooks/useLoad';
import { formatMoney } from '../../../lib/subscriptions/subscription-ui';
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
  const plans = useLoad(() => adminBillingService.plans(), []);

  const activePlan = plans.data?.find((p) => p.isActive) ?? null;
  const h = health.data;

  const reportCount = reports.data ? new Set(reports.data.map((r) => r.message.id)).size : null;
  const toReview = h ? h.payments.awaitingReview : null;
  const anyError = health.error || requests.error || suspended.error || reports.error || plans.error;
  const healthy = h ? h.database && h.redis && h.alive && h.outbox.deadLettered === 0 : null;

  return (
    <div className="space-y-6">
      <HeroBanner title="Platform overview"
        subtitle={healthy === null ? 'What needs attention across LinkMart today.'
          : healthy ? 'All systems are running. Here is what needs a person today.'
          : 'Something in the system needs attention: see System below.'}>
        <HeroLink href="/admin/vendors">Vendors</HeroLink>
        <HeroLink href="/admin/bookings" tone="outline">Bookings</HeroLink>
      </HeroBanner>

      {anyError && (
        <Notice tone="error" title="Some figures couldn’t be loaded"
          action={<Button size="sm" variant="secondary" onClick={() => { void health.reload(); void requests.reload(); void suspended.reload(); void reports.reload(); void plans.reload(); }}>Retry</Button>} />
      )}

      {plans.data && !activePlan && (
        <Notice tone="warning" title="No subscription price is active"
          action={<Link href="/admin/subscriptions" className="text-[13px] font-semibold underline">Set a price</Link>}>
          Vendors aren’t billed when their trial ends until a price is activated.
        </Notice>
      )}

      <StatGrid cols={4}>
        <StatCard label="Payments to review" value={toReview ?? '–'} icon={<Receipt size={20} />} tone={toReview ? 'red' : 'green'} href="/admin/payments" />
        <StatCard label="Reported messages" value={reportCount ?? '–'} icon={<Flag size={20} />} tone={reportCount ? 'orange' : 'green'} href="/admin/messages" />
        <StatCard label="Awaiting a vendor" value={requests.data ? capped(requests.data.length) : '–'} icon={<CalendarClock size={20} />} tone="ink" href="/admin/bookings" />
        <StatCard label="Suspended vendors" value={suspended.data ? capped(suspended.data.length) : '–'} icon={<Store size={20} />} tone="ink" href="/admin/vendors" />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <SectionCard title="Subscription price" viewAll={{ href: '/admin/subscriptions', label: 'Manage' }}>
          {plans.loading && !plans.data ? <Skeleton className="h-8 w-40" /> : activePlan ? (
            <div className="rounded-xl bg-page px-4 py-4">
              <p className="text-[26px] font-bold text-primary tabular-nums">{formatMoney(activePlan.amountMinor, activePlan.currency)}</p>
              <p className="mt-0.5 text-[14px] text-text-secondary">per {activePlan.interval} · {activePlan.name}</p>
            </div>
          ) : <p className="text-[15px] text-text-secondary">Not set</p>}
        </SectionCard>

        <SectionCard title="System" action={<Activity size={18} className="text-text-muted" aria-hidden />}>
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
    </div>
  );
}
