'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import type { Competition, CompetitionStatus } from '@/entities/competition/types';
import { designWorkflowLabel } from '@/shared/lib/competition-design-workflow';

const fetchOpts: RequestInit = { credentials: 'include' };

const STATUS_LABELS: Record<CompetitionStatus, string> = {
  open: 'Open',
  closed: 'Closed',
  upcoming: 'Upcoming',
  draft: 'Draft',
  reviewing: 'Review',
  preview: 'Preview',
};

type SessionResp =
  | { ok: false; configured: boolean }
  | {
      ok: true;
      configured: true;
      totpAccess: 'full' | 'totp_setup';
      scope:
        | { kind: 'designer' }
        | { kind: 'root' }
        | { kind: 'competition' }
        | { kind: 'product' }
        | { kind: 'season' };
    };

export function DesignerAdminPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Competition[]>([]);
  const [listLoading, setListLoading] = useState(false);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/session', fetchOpts);
      const data = (await res.json()) as SessionResp;
      if (!data.configured || !data.ok) {
        router.replace('/admin/bug-bounty/login');
        return;
      }
      if (data.totpAccess === 'totp_setup') {
        router.replace('/admin/bug-bounty/setup-2fa');
        return;
      }
      if (data.scope.kind === 'competition') {
        router.replace('/admin/bug-bounty/competition');
        return;
      }
      if (data.scope.kind !== 'designer' && data.scope.kind !== 'root') {
        router.replace('/admin/bug-bounty/login');
        return;
      }
    } catch {
      router.replace('/admin/bug-bounty/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const load = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/competitions/designer', fetchOpts);
      const data = (await res.json()) as Competition[] | { error?: string };
      if (!res.ok) {
        toast.error((data as { error?: string }).error ?? 'Failed to load assignments');
        return;
      }
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!loading) void load();
  }, [loading, load]);

  const logout = async () => {
    await fetch('/api/bug-bounty/admin/logout', { ...fetchOpts, method: 'POST' });
    router.replace('/admin/bug-bounty/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
        Checking session…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Competition mockups</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Upload images, configure frames, and submit to the admin for publication.
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" className="text-zinc-400" onClick={() => void logout()}>
          Log out
        </Button>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-zinc-400"
          disabled={listLoading}
          onClick={() => void load()}
        >
          Refresh
        </Button>
      </div>

      {listLoading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No assigned competitions.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Stage</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="px-3 py-2 font-medium text-zinc-100">{c.title}</td>
                  <td className="px-3 py-2 text-zinc-400">{STATUS_LABELS[c.status] ?? c.status}</td>
                  <td className="px-3 py-2 text-zinc-400">{designWorkflowLabel(c.designWorkflow)}</td>
                  <td className="px-3 py-2">
                    {c.designWorkflow === 'with_designer' ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          router.push(`/admin/bug-bounty/design/${encodeURIComponent(c.id)}`)
                        }
                      >
                        Edit mockups
                      </Button>
                    ) : (
                      <span className="text-xs text-zinc-500">Submitted to admin</span>
                    )}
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
