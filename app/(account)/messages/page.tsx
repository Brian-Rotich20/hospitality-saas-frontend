'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HeroBanner } from '../../components/ui/Dashboard';
import { useAuth } from '../../lib/auth/auth.context';
import { useConversations } from '../../lib/messaging/unread';
import { ConversationList } from '../../components/messaging/ConversationList';
import { PAGE_SIZE, Pager } from '../../components/admin/AdminList';
import { MAX_OFFSET } from '../../lib/pagination';

function InboxPage({ page, onPage }: { page: number; onPage: (page: number) => void }) {
  const { items, error, refresh } = useConversations(true, 20_000, PAGE_SIZE + 1, page * PAGE_SIZE);
  const rows = items?.slice(0, PAGE_SIZE) ?? null;
  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <ConversationList items={rows} error={error} onRetry={() => void refresh()} />
      <Pager page={page} shown={rows?.length ?? 0} onPage={onPage}
        hasNext={(items?.length ?? 0) > PAGE_SIZE && (page + 1) * PAGE_SIZE <= MAX_OFFSET} />
    </div>
  );
}

export default function MessagesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [page, setPage] = useState(0);

  return (
    <div className="space-y-5">
      <HeroBanner title="Messages"
        subtitle={<>Talk to the {user?.role === 'vendor' ? 'customers whose bookings you accepted' : 'vendors who accepted your bookings'}. LinkMart does not handle payment; agree on it directly.</>} />
      <div className="max-w-[820px]">

      {isAdmin ? (
        <p className="text-sm text-gray-600 bg-white border border-gray-200 rounded-2xl p-5">
          Administrators don&apos;t have an inbox. Open a conversation from{' '}
          <Link href="/admin/messages" className="font-bold underline">Message reports</Link>.
        </p>
      ) : (
        <InboxPage key={page} page={page} onPage={setPage} />
      )}
      </div>
    </div>
  );
}
