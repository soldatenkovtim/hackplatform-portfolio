'use client';

import { useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { AdminPlatformStatsTab } from './admin-platform-stats-tab';
import { AdminPlatformUsersTab } from './admin-platform-users-tab';
import { AdminPlatformNotificationsTab } from './admin-platform-notifications-tab';

type PlatformSub = 'stats' | 'users' | 'notifications';

const LABELS: Record<PlatformSub, string> = {
  stats: 'Statistics',
  users: 'Users',
  notifications: 'Notifications',
};

/** Платформа: пользователи, статистика, рассылки. */
export function AdminPlatformHubTab() {
  const [sub, setSub] = useState<PlatformSub>('stats');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(LABELS) as PlatformSub[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSub(key)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm transition-colors',
              sub === key
                ? 'bg-zinc-100 text-zinc-900'
                : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800',
            )}
          >
            {LABELS[key]}
          </button>
        ))}
      </div>
      {sub === 'stats' ? (
        <AdminPlatformStatsTab />
      ) : sub === 'users' ? (
        <AdminPlatformUsersTab />
      ) : (
        <AdminPlatformNotificationsTab />
      )}
    </div>
  );
}
