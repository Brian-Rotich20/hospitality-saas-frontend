import { useEffect, useSyncExternalStore } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../auth/auth.context';

// The signed-in person's display name and photo, shared by the sidebar, navbar and pages.
// For vendors the photo IS the business logo: the backend keeps users.avatarUrl and
// vendors.logo identical, so every avatar on the site shows the same image.
// One request per user; refreshProfile() re-reads it after an upload so every avatar
// updates at once instead of after a reload.

export interface ProfileSnapshot {
  avatarUrl: string | null;
  fullName:  string | null;
}

let snapshot: ProfileSnapshot | null = null;
let ownerId: string | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

async function load(userId: string) {
  try {
    const res = await apiClient.get<{ avatarUrl?: string | null; fullName?: string | null }>('/users/me');
    if (ownerId !== userId) return; // signed out or switched account meanwhile
    snapshot = { avatarUrl: res.data?.avatarUrl ?? null, fullName: res.data?.fullName ?? null };
    emit();
  } catch { /* avatars fall back to initials */ }
}

/** Re-read the profile (after a photo/logo upload or a name change). */
export function refreshProfile(): Promise<void> {
  if (!ownerId) return Promise.resolve();
  inflight = load(ownerId).finally(() => { inflight = null; });
  return inflight;
}

/** Show a just-saved image everywhere immediately, then confirm from the server. */
export function setProfileImage(url: string) {
  snapshot = { avatarUrl: url, fullName: snapshot?.fullName ?? null };
  emit();
  void refreshProfile();
}

export function useProfile(): ProfileSnapshot | null {
  const { user, isAuthenticated } = useAuth();
  const userId = isAuthenticated ? user?.userId ?? null : null;

  useEffect(() => {
    if (!userId) {
      if (ownerId) { ownerId = null; snapshot = null; emit(); }
      return;
    }
    if (ownerId === userId && (snapshot || inflight)) return;
    ownerId = userId;
    snapshot = null;
    inflight = load(userId).finally(() => { inflight = null; });
  }, [userId]);

  const current = useSyncExternalStore(subscribe, () => snapshot, () => null);
  return userId && ownerId === userId ? current : null;
}
