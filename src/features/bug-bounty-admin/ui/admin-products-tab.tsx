'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

const fetchOpts: RequestInit = { credentials: 'include' };

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  createdAt: string;
  seasonsCount: number;
  reportsCount: number;
  adminsCount: number;
};

/**
 * Продукты багбаунти: список, создание (root), переход в панель продукта.
 * Сезоны настраиваются внутри панели каждого продукта.
 */
export function AdminProductsTab() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/bug-bounty/admin/products', fetchOpts);
      const data = (await res.json()) as { error?: string; products?: ProductRow[] };
      if (!res.ok) {
        const msg = data.error ?? 'Failed to load products';
        setLoadError(msg);
        toast.error(msg);
        return;
      }
      setRows(data.products ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submitCreate = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/products', {
        ...fetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: slug.trim(),
          name: name.trim(),
          description: description.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to create product');
        return;
      }
      toast.success('Product created');
      setCreateOpen(false);
      setSlug('');
      setName('');
      setDescription('');
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Bug bounty products. Each has its own seasons, participants, and moderation team.
        </p>
        <div className="flex gap-2">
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
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            New product
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
        Slug in Latin characters (e.g. <strong className="text-zinc-300">core-platform</strong>). After creation,
        open the product and create the first season. Public pages may need theme code in{' '}
        <code className="rounded bg-zinc-800 px-1 py-0.5">bug-bounty-product-theme</code>.
      </div>

      {loadError ? (
        <p className="text-sm text-red-400">{loadError}</p>
      ) : null}

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 && !loadError ? (
        <div className="space-y-2 text-sm text-zinc-500">
          <p>No BugBountyProduct rows in this environment yet.</p>
          <p>
            This does not mean products are missing from the repository — they need to be written to
            PostgreSQL once (migration or seeder). Locally:{' '}
            <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">
              npm run db:seed-bug-bounty
            </code>
            . On Coolify: make sure{' '}
            <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">npm run db:deploy</code> runs on deploy.
          </p>
        </div>
      ) : rows.length === 0 ? null : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Slug</th>
                <th className="px-3 py-2 font-medium">Seasons</th>
                <th className="px-3 py-2 font-medium">Reports</th>
                <th className="px-3 py-2 font-medium">Admins</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="px-3 py-2 font-medium text-zinc-100">{p.name}</td>
                  <td className="px-3 py-2 font-mono text-xs text-zinc-400">{p.slug}</td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{p.seasonsCount}</td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{p.reportsCount}</td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{p.adminsCount}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Link
                      href={`/admin/bug-bounty/${encodeURIComponent(p.slug)}`}
                      className="rounded-md border border-zinc-600 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New product</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Slug is used in URLs: /bugbounty/[slug] and /admin/bug-bounty/[slug].
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Slug (my-product)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              rows={3}
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              disabled={submitting}
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" disabled={submitting} onClick={() => void submitCreate()}>
              {submitting ? 'Creating…' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
