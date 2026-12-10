import Link from 'next/link';
import { formatTimestamp } from '../../lib/bookings/booking-ui';
import type { ProviderEvent } from '../../lib/types/subscription';
import { Badge, Table } from '../ui/Surface';

export function ProviderEventsTable({ events, showAttempt = false }: { events: ProviderEvent[]; showAttempt?: boolean }) {
  return (
    <Table label="Provider events">
      <thead><tr><th>Event</th><th>Provider</th><th>Received</th><th>Processing</th>{showAttempt && <th>Payment</th>}</tr></thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id}>
            <td className="font-semibold">{event.eventType}</td>
            <td>{event.provider === 'daraja' ? 'M-Pesa' : 'Paystack'}</td>
            <td className="whitespace-nowrap">{formatTimestamp(event.receivedAt)}</td>
            <td>
              <Badge tone={event.processedAt ? 'success' : 'warning'}>{event.processedAt ? 'Processed' : 'Unprocessed'}</Badge>
              {event.lastError && <p className="mt-1 min-w-40 max-w-sm break-words text-xs text-text-secondary">{event.lastError}</p>}
              <p className="mt-1 text-xs text-text-secondary">Attempts {event.processingAttempts}</p>
            </td>
            {showAttempt && <td>{event.attemptId ? <Link className="text-primary underline" href={`/admin/payments/${event.attemptId}`}>View payment</Link> : 'Unmatched'}</td>}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
