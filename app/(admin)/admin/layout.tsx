'use client';

import { useAuth } from '../../lib/auth/auth.context';
import { AppShell } from '../../components/layout/AppShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

// Access is enforced by middleware.ts (admins only) and by the backend on every call.
// Waiting for the session keeps the sidebar from flashing another role's menu.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullPage />;
  return <AppShell width={1200}>{children}</AppShell>;
}
