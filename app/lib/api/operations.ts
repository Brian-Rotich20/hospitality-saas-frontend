import { apiClient } from './client';

export type QueueName = 'bookings' | 'scheduler';
export type OutboxState = 'failed' | 'pending' | 'retrying';
interface Page { limit: number; offset: number }

interface FailedJob {
  id: string | null;
  name: string;
  attemptsMade: number;
  maxAttempts: number;
  failedReason: string | null;
  createdAt: string;
  finishedAt: string | null;
}

interface OutboxEntry {
  id: string;
  topic: string;
  attempts: number;
  deliveredCount: number;
  lastError: string | null;
  failedAt: string | null;
  createdAt: string;
}

interface AuditEntry {
  id: string;
  action: string;
  actorType: string;
  actorUserId: string | null;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}

const root = '/admin/operations';

export const operationsService = {
  failedJobs: (queue: QueueName, params: Page) => apiClient.get<FailedJob[]>(`${root}/queues/${queue}/failed`, { params }),
  retryJob: (queue: QueueName, id: string) => apiClient.post(`${root}/queues/${queue}/jobs/${encodeURIComponent(id)}/retry`, {}),
  outbox: (state: OutboxState, params: Page) => apiClient.get<OutboxEntry[]>(`${root}/outbox`, { params: { ...params, state } }),
  retryOutbox: (id: string) => apiClient.post(`${root}/outbox/${encodeURIComponent(id)}/retry`, {}),
  audit: (params: Page & { entityType?: string; entityId?: string; action?: string }) => apiClient.get<AuditEntry[]>(`${root}/audit`, { params }),
};
