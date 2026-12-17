'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { vendorsService } from '../../lib/api/endpoints';
import { Notice } from '../ui/Surface';

interface VendorMe { status?: string }

export function VendorStatusBanner() {
  const pathname = usePathname();
  const [me, setMe] = useState<VendorMe | null>(null);

  useEffect(() => {
    let cancelled = false;
    vendorsService.getProfile()
      .then((res) => { if (!cancelled) setMe(res.data as unknown as VendorMe); })
      .catch(() => { /* pages report their own errors */ });
    return () => { cancelled = true; };
  }, [pathname]);

  if (!me) return null;
  if (me.status === 'suspended') {
    return (
      <div className="mb-5">
        <Notice tone="error" title="Your vendor account is suspended">
          Your listings are hidden and changes are blocked. You can still see your bookings and messages. Contact LinkMart support to resolve this.
        </Notice>
      </div>
    );
  }
  return null;
}
