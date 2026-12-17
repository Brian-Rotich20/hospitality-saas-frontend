import { format } from 'date-fns';
import type { AttemptStatus } from '../types/subscription';

export function formatMoney(amountMinor: number, currency = 'KES'): string {
  const major = amountMinor / 100;
  return `${currency} ${major.toLocaleString('en-KE', { minimumFractionDigits: major % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function formatDay(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : format(d, 'd MMM yyyy');
}

export const ATTEMPT_LABEL: Record<AttemptStatus, string> = {
  initiated: 'Starting', pending: 'Pending', succeeded: 'Paid', failed: 'Failed', cancelled: 'Cancelled', reversed: 'Reversed',
};
