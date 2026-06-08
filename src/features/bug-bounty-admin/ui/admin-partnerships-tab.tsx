'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

type PartnershipRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  company: string | null;
  description: string | null;
  source: string | null;
  createdAt: string;
};

export function AdminPartnershipsTab() {
  const [rows, setRows] = useState<PartnershipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRow, setSelectedRow] = useState<PartnershipRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/partnership-applications?limit=2000', adminFetchOpts);
      const data = (await res.json()) as {
        error?: string;
        applications?: PartnershipRow[];
      };
      if (!res.ok) {
        setRows([]);
        return;
      }
      setRows(data.applications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Applications from the Collaboration form. Total:{' '}
          <span className="text-zinc-300">{rows.length}</span>
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-zinc-400"
          disabled={loading}
          onClick={() => void load()}
        >
          Refresh
        </Button>
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No partnership applications yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[1040px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Phone</th>
                <th className="px-3 py-2 font-medium">Company</th>
                <th className="px-3 py-2 font-medium">Message</th>
                <th className="px-3 py-2 font-medium">Source</th>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-zinc-800/80 align-top last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="max-w-[140px] truncate px-3 py-2 font-medium text-zinc-100">
                    {row.fullName}
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-2" title={row.email}>
                    {row.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-400">
                    {row.phone ?? '—'}
                  </td>
                  <td className="max-w-[120px] truncate px-3 py-2 text-zinc-400">
                    {row.company ?? '—'}
                  </td>
                  <td className="max-w-[240px] px-3 py-2 text-zinc-400">
                    <span className="line-clamp-3" title={row.description ?? ''}>
                      {row.description ?? '—'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {row.source ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {new Date(row.createdAt).toLocaleString('ru-RU')}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-zinc-300"
                      onClick={() => setSelectedRow(row)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(selectedRow)} onOpenChange={(open) => !open && setSelectedRow(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-zinc-800 bg-zinc-950 text-zinc-100">
          {selectedRow ? (
            <>
              <DialogHeader>
                <DialogTitle>Partnership application</DialogTitle>
                <DialogDescription className="text-zinc-500">
                  Full response data from the Collaboration form
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Name</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.fullName}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Email</p>
                  <p className="break-all text-sm text-zinc-100">{selectedRow.email}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Phone</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.phone ?? '—'}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Company</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.company ?? '—'}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Source</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.source ?? '—'}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Date</p>
                  <p className="break-words text-sm text-zinc-100">
                    {new Date(selectedRow.createdAt).toLocaleString('ru-RU')}
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                <p className="mb-2 text-xs uppercase tracking-wide text-zinc-500">Message</p>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                  {selectedRow.description ?? '—'}
                </p>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
