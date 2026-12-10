'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ProviderEventsTable } from '../../../../components/admin/ProviderEventsTable';
import { Button } from '../../../../components/ui/Button';
import { Badge, Card, DescriptionList, Notice, PageHeader, Skeleton, Table } from '../../../../components/ui/Surface';
import { adminBillingService } from '../../../../lib/api/endpoints';
import { formatTimestamp } from '../../../../lib/bookings/booking-ui';
import { useLoad } from '../../../../lib/hooks/useLoad';
import { ATTEMPT_LABEL, formatMoney } from '../../../../lib/subscriptions/subscription-ui';

export default function PaymentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useLoad(() => adminBillingService.payment(id), [id]);
  const attempt = data?.attempt;
  const invoice = data?.invoice;

  return (
    <div>
      <PageHeader title="Payment details" back={{ href: '/admin/payments', label: 'All payments' }} />
      {loading ? <Skeleton className="h-52" /> : error ? (
        <Notice tone="error" title={error.status === 404 ? 'Payment not found' : error.message}
          action={error.status !== 404 && <Button size="sm" variant="secondary" onClick={() => void reload()}>Retry</Button>} />
      ) : data && attempt?.id === id && (
        <div className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-2">
            <Card title="Payment attempt" action={<Badge>{ATTEMPT_LABEL[attempt.status]}</Badge>}>
              <DescriptionList items={[
                { label: 'Amount', value: formatMoney(attempt.amountMinor, attempt.currency) },
                { label: 'Vendor', value: <Link className="text-primary underline" href={`/admin/vendors/${attempt.vendorId}`}>View vendor</Link> },
                { label: 'Provider', value: attempt.provider === 'daraja' ? 'M-Pesa' : 'Paystack' },
                { label: 'Reference', value: attempt.providerReference ?? '—' },
                { label: 'Receipt', value: attempt.providerReceipt ?? '—' },
                { label: 'Created', value: formatTimestamp(attempt.createdAt) },
                { label: 'Verified', value: attempt.verifiedAt ? formatTimestamp(attempt.verifiedAt) : '—' },
                ...(attempt.failureReason ? [{ label: 'Failure', value: attempt.failureReason }] : []),
                ...(attempt.reviewReason ? [{ label: 'Review reason', value: attempt.reviewReason.replaceAll('_', ' ') }] : []),
                ...(attempt.reviewNote ? [{ label: 'Review note', value: attempt.reviewNote }] : []),
              ]} />
            </Card>
            <Card title="Invoice">
              {invoice ? <DescriptionList items={[
                { label: 'Status', value: <span className="capitalize">{invoice.status}</span> },
                { label: 'Amount', value: formatMoney(invoice.amountMinor, invoice.currency) },
                { label: 'Due', value: formatTimestamp(invoice.dueAt) },
                { label: 'Paid', value: invoice.paidAt ? formatTimestamp(invoice.paidAt) : '—' },
              ]} /> : <p className="text-sm text-text-secondary">No invoice found.</p>}
            </Card>
          </div>
          <Card title="Provider events" padded={false}>
            {data.providerEvents.length ? <ProviderEventsTable events={data.providerEvents} /> : <p className="p-5 text-sm text-text-secondary">No provider events for this attempt.</p>}
          </Card>
          <Card title="Revenue entries" padded={false}>
            {data.revenueEntries.length ? (
              <Table label="Revenue entries">
                <thead><tr><th>Entry</th><th>Amount</th><th>Date</th></tr></thead>
                <tbody>{data.revenueEntries.map((entry) => <tr key={entry.id}>
                  <td className="capitalize">{entry.entryType.replaceAll('_', ' ')}</td><td>{formatMoney(entry.amountMinor, entry.currency)}</td>
                  <td className="whitespace-nowrap">{formatTimestamp(entry.occurredAt)}</td>
                </tr>)}</tbody>
              </Table>
            ) : <p className="p-5 text-sm text-text-secondary">No revenue entries for this attempt.</p>}
          </Card>
          <Card title="Audit history">
            {data.auditTrail.length ? <ul className="space-y-3 text-sm">{data.auditTrail.map((event) => <li key={event.id}>
              <p className="font-semibold">{event.action}</p><p className="text-text-secondary">{event.actorType} · {formatTimestamp(event.createdAt)}</p>
            </li>)}</ul> : <p className="text-sm text-text-secondary">No audit events for this attempt.</p>}
          </Card>
        </div>
      )}
    </div>
  );
}
