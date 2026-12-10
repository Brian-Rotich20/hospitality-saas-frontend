'use client';

import { useParams } from 'next/navigation';
import { BookingStatusBadge } from '../../../../components/bookings/BookingStatusBadge';
import { BookingTimeline } from '../../../../components/bookings/BookingTimeline';
import { Button } from '../../../../components/ui/Button';
import { Card, DescriptionList, Notice, PageHeader, Skeleton } from '../../../../components/ui/Surface';
import { adminService } from '../../../../lib/api/endpoints';
import { formatDateRange, formatTimestamp } from '../../../../lib/bookings/booking-ui';
import { useLoad } from '../../../../lib/hooks/useLoad';

export default function AdminBookingPage() {
  const { id } = useParams<{ id: string }>();
  const { data: booking, loading, error, reload } = useLoad(() => adminService.getBooking(id), [id]);

  return (
    <div>
      <PageHeader title={booking?.id === id ? booking.listing?.title ?? 'Booking details' : 'Booking details'}
        back={{ href: '/admin/bookings', label: 'All bookings' }} />
      {loading ? <Skeleton className="h-52" /> : error ? (
        <Notice tone="error" title={error.status === 404 ? 'Booking not found' : error.message}
          action={error.status !== 404 && <Button size="sm" variant="secondary" onClick={() => void reload()}>Retry</Button>} />
      ) : booking?.id === id && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="Request" action={<BookingStatusBadge status={booking.status} />}>
            <DescriptionList items={[
              { label: 'Customer', value: booking.customer?.fullName ?? '—' },
              { label: 'Vendor', value: booking.vendor?.businessName ?? '—' },
              { label: 'Dates', value: formatDateRange(booking.startDate, booking.endDate) },
              { label: 'Guests', value: booking.guests.toLocaleString('en-KE') },
              { label: 'Requested', value: formatTimestamp(booking.createdAt) },
              ...(booking.respondBy ? [{ label: 'Reply deadline', value: formatTimestamp(booking.respondBy) }] : []),
              ...(booking.specialRequests ? [{ label: 'Special requests', value: booking.specialRequests }] : []),
            ]} />
          </Card>
          <Card title="Booking history"><BookingTimeline events={booking.events} /></Card>
        </div>
      )}
    </div>
  );
}
