'use client';

import { Suspense } from 'react';
import { BugBountyAdminPanel } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-panel';

/**
 * Корневая страница админки багбаунти. Сюда заходит только корневой админ
 * (либо «провалившийся» из любой дочерней панели). Если сессии нет, BugBountyAdminPanel
 * сам редиректит на /admin/bug-bounty/login.
 */
export default function BugBountyAdminPage() {
  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-8 text-zinc-100 md:px-8">
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
            Loading…
          </div>
        }
      >
        <BugBountyAdminPanel expectedScope={{ kind: 'root' }} />
      </Suspense>
    </div>
  );
}
