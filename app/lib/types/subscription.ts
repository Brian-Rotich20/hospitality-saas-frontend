// Historical billing and payment records.
// Money is an integer in minor units (KES cents): display amountMinor / 100.

export type AttemptStatus = 'initiated' | 'pending' | 'succeeded' | 'failed' | 'cancelled' | 'reversed';

export interface Invoice {
  id: string;
  subscriptionId: string;
  planId: string;
  amountMinor: number;
  currency: string;
  periodStart: string;
  periodEnd: string;
  dueAt: string;
  status: 'open' | 'paid' | 'void';
  paidAt: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  createdAt: string;
}

export interface PaymentHistoryRow {
  id: string;
  invoiceId: string;
  provider: 'paystack' | 'daraja';
  status: AttemptStatus;
  amountMinor: number;
  currency: string;
  providerReference: string | null;
  providerReceipt: string | null;
  phoneMasked: string | null;
  failureReason: string | null;
  initiatedBy: string;
  createdAt: string;
  completedAt: string | null;
}

export interface AdminVendorBilling {
  vendor: { id: string; businessName: string; status: string; createdAt: string };
  invoices: Invoice[];
  payments: (PaymentHistoryRow & { requiresReview?: boolean; reviewReason?: string | null })[];
  auditTrail: { id: string; action: string; actorType: string; createdAt: string; details?: unknown }[];
}

export interface AdminPaymentRow {
  id: string;
  vendorId: string;
  businessName: string;
  invoiceId: string;
  provider: 'paystack' | 'daraja';
  status: AttemptStatus;
  amountMinor: number;
  currency: string;
  providerReference: string | null;
  providerReceipt: string | null;
  failureReason: string | null;
  requiresReview: boolean;
  reviewReason: string | null;
  reviewedAt: string | null;
  initiatedBy: string;
  createdAt: string;
  completedAt: string | null;
  reversedAt: string | null;
}

export interface RevenueRow {
  currency: string;
  entryType: 'subscription_payment' | 'reversal' | 'refund';
  totalMinor: number;
  count: number;
  needsReview: number;
}

export interface ProviderEvent {
  id: string;
  provider: AdminPaymentRow['provider'];
  eventType: string;
  attemptId: string | null;
  receivedAt: string;
  processedAt: string | null;
  processingAttempts: number;
  lastError: string | null;
}

export interface AdminPaymentDetail {
  attempt: Omit<AdminPaymentRow, 'businessName'> & { verifiedAt: string | null; reviewNote: string | null };
  invoice: Invoice | null;
  providerEvents: ProviderEvent[];
  revenueEntries: { id: string; entryType: RevenueRow['entryType']; amountMinor: number; currency: string; occurredAt: string }[];
  auditTrail: AdminVendorBilling['auditTrail'];
}
