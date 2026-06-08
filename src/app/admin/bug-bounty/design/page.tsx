'use client';

import { Suspense } from 'react';
import { DesignerAdminPanel } from '@/features/bug-bounty-admin/ui/designer-admin-panel';

export default function BugBountyDesignerAdminPage() {
  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-8 text-zinc-100 md:px-8">
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
            Loading…
          </div>
        }
      >
        <DesignerAdminPanel />
      </Suspense>
    </div>
  );
}
