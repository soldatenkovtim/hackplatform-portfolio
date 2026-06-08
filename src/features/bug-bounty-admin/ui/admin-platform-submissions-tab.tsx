'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type Submission = {
  id: string;
  user_email: string;
  user_name: string | null;
  competition_title: string;
  title: string;
  status: 'pending' | 'evaluated' | 'rejected';
  score: number | null;
  created_at: string;
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  evaluated: 'Evaluated',
  rejected: 'Rejected',
};

function mapStatus(raw: unknown): Submission['status'] {
  const s = String(raw ?? 'pending')
  if (s === 'evaluated') return 'evaluated'
  if (s === 'rejected' || s === 'error') return 'rejected'
  return 'pending'
}

function normalizeSubmission(raw: Record<string, unknown>): Submission {
  return {
    id: String(raw.id ?? ''),
    user_email: String(raw.user_email ?? raw.userEmail ?? ''),
    user_name: (raw.user_name ?? raw.userName ?? null) as string | null,
    competition_title: String(raw.competition_title ?? raw.competitionTitle ?? ''),
    title: String(raw.title ?? ''),
    status: mapStatus(raw.status),
    score: typeof raw.score === 'number' ? raw.score : null,
    created_at: String(raw.created_at ?? raw.createdAt ?? ''),
  }
}

export function AdminPlatformSubmissionsTab() {
  const [rows, setRows] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/submissions', adminFetchOpts);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRows(
        Array.isArray(data)
          ? data.map((row) => normalizeSubmission(row as Record<string, unknown>))
          : [],
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = rows.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.user_email.toLowerCase().includes(q) ||
      (s.user_name?.toLowerCase().includes(q) ?? false) ||
      s.competition_title.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const inputClass =
    'h-10 rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500';

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-500">
        Competition submissions from participants. Scoring happens in the jury interface or on the competition page.
      </p>
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`${inputClass} w-full pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={inputClass}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="evaluated">Evaluated</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-zinc-500">No submissions</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Submission</th>
                <th className="px-3 py-2 font-medium">Participant</th>
                <th className="px-3 py-2 font-medium">Competition</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="px-3 py-2 font-medium text-zinc-100">{s.title}</td>
                  <td className="px-3 py-2 text-zinc-400">
                    {s.user_name || s.user_email}
                  </td>
                  <td className="px-3 py-2 text-zinc-400">{s.competition_title}</td>
                  <td className="px-3 py-2">
                    <span className="rounded bg-zinc-700/40 px-2 py-0.5 text-xs">
                      {STATUS_LABELS[s.status] ?? s.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">
                    {s.score ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-zinc-500">
                    {new Date(s.created_at).toLocaleDateString('ru-RU')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
