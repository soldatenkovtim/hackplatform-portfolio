'use client';

import { Suspense } from 'react';
import { BugBountyAdminPanel } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-panel';

/** Панель админа competitions: только competitions и категории рейтинга. */
export default function CompetitionAdminPage() {
  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-8 text-zinc-100 md:px-8">
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
            Loading…
          </div>
        }
      >
        <BugBountyAdminPanel expectedScope={{ kind: 'competition' }} />
      </Suspense>
    </div>
  );
}
