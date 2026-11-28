// app/(vendor)/vendor/listings/page.tsx
import { VendorListingsClient } from '../../../components/listings/VendorListingsClient';
import { serverFetch } from '../../../lib/api/server';
import type { Listing } from '../../../lib/types/listing';

export default async function VendorListingsPage() {
  const { data: listings, error } = await serverFetch<Listing[]>('/listings/me');

  if (error) {
    console.error('[VendorListingsPage] failed to load listings:', error);
  }

  return <VendorListingsClient initialListings={listings ?? []} />;
}
