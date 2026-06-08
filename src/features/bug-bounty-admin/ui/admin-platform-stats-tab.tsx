'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, UserCheck, UserPlus, Users } from 'lucide-react';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type Stats = {
  users: {
    total: number;
    byRole: Record<string, number>;
    newToday: number;
    newThisWeek: number;
    newThisMonth: number;
    activeThisWeek: number;
    verified: number;
    verifiedPercent: number;
  };
  notifications: { total: number; unread: number };
};

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  subtext?: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-5">
      <Icon className="mb-3 h-5 w-5 text-zinc-400" />
      <div className="text-2xl font-semibold tabular-nums text-zinc-100">{value}</div>
      <div className="text-sm text-zinc-500">{label}</div>
      {subtext ? <div className="mt-1 text-xs text-zinc-600">{subtext}</div> : null}
    </div>
  );
}

export function AdminPlatformStatsTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/stats', adminFetchOpts);
      const data = (await res.json()) as Stats & { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Failed to load statistics');
        return;
      }
      setStats(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !stats) {
    return <p className="text-sm text-zinc-500">Loading…</p>;
  }
  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }
  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          className="text-sm text-zinc-400 hover:text-zinc-200"
          onClick={() => void load()}
        >
          Refresh
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats.users.total} />
        <StatCard
          icon={UserPlus}
          label="New today"
          value={stats.users.newToday}
          subtext={`${stats.users.newThisWeek} this week`}
        />
        <StatCard icon={Activity} label="Active this week" value={stats.users.activeThisWeek} />
        <StatCard
          icon={UserCheck}
          label="Verified"
          value={`${stats.users.verifiedPercent}%`}
          subtext={`${stats.users.verified} of ${stats.users.total}`}
        />
      </div>
      <div>
        <h3 className="mb-3 text-sm font-medium text-zinc-300">By role</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Object.entries(stats.users.byRole).map(([role, count]) => (
            <div
              key={role}
              className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-4 py-3"
            >
              <div className="text-xl font-semibold tabular-nums text-zinc-100">{count}</div>
              <div className="text-xs capitalize text-zinc-500">{role}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-zinc-600">
        Notifications in system: {stats.notifications.total}, unread:{' '}
        {stats.notifications.unread}
      </p>
    </div>
  );
}
