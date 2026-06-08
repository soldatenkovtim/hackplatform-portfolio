'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
import type { AdminScope } from './admin-scope';

const fetchOpts: RequestInit = { credentials: 'include' };

type AdminAccountRow = {
  id: string;
  login: string;
  scopeKind: 'PRODUCT' | 'SEASON' | 'DESIGNER' | 'COMPETITION';
  productId: string | null;
  seasonId: string | null;
  productSlug: string | null;
  productName: string | null;
  seasonSlug: string | null;
  seasonName: string | null;
  createdByKind: string | null;
  createdAt: string;
  lastLoginAt: string | null;
};

type ProductOption = { id: string; slug: string; name: string };

type CreateScopeKind = 'PRODUCT' | 'DESIGNER' | 'COMPETITION';

type Props = {
  scope: AdminScope;
};

function scopeKindLabel(kind: AdminAccountRow['scopeKind']): string {
  switch (kind) {
    case 'PRODUCT':
      return 'Product';
    case 'SEASON':
      return 'Season (legacy)';
    case 'DESIGNER':
      return 'Designer';
    case 'COMPETITION':
      return 'Competitions';
    default:
      return kind;
  }
}

/**
 * Управление дочерними админами (только корневой).
 */
export function AdminAccountsTab({ scope }: Props) {
  const [rows, setRows] = useState<AdminAccountRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<AdminAccountRow | null>(null);

  const [scopeKind, setScopeKind] = useState<CreateScopeKind>('PRODUCT');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [productId, setProductId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetPassword, setResetPassword] = useState('');

  const isRoot = scope.kind === 'root';
  const canManageAccounts = isRoot;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/admin-accounts', fetchOpts);
      const data = (await res.json()) as { error?: string; accounts?: AdminAccountRow[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load admins');
        return;
      }
      setRows(data.accounts ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    const res = await fetch('/api/bug-bounty/admin/products', fetchOpts);
    if (!res.ok) return;
    const data = (await res.json()) as { products?: ProductOption[] };
    setProducts(data.products ?? []);
  }, []);

  useEffect(() => {
    void load();
    if (isRoot) void loadProducts();
  }, [load, loadProducts, isRoot]);

  const startCreate = () => {
    setLogin('');
    setPassword('');
    setScopeKind('PRODUCT');
    setProductId('');
    setCreateOpen(true);
  };

  const submitCreate = async () => {
    if (!login.trim() || !password) {
      toast.error('Enter login and password');
      return;
    }
    if (scopeKind === 'PRODUCT' && !productId) {
      toast.error('Select a product');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/admin-accounts', {
        ...fetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login: login.trim(),
          password,
          scopeKind,
          ...(scopeKind === 'PRODUCT' ? { productId } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to create');
        return;
      }
      toast.success('Admin created — share login and password through a secure channel');
      setCreateOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (a: AdminAccountRow) => {
    if (
      !window.confirm(`Delete admin "${a.login}"? Their session will be invalidated immediately.`)
    ) {
      return;
    }
    const res = await fetch(
      `/api/bug-bounty/admin/admin-accounts/${encodeURIComponent(a.id)}`,
      { ...fetchOpts, method: 'DELETE' },
    );
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? 'Failed to delete');
      return;
    }
    toast.success('Admin deleted');
    await load();
  };

  const submitReset = async () => {
    if (!resetTarget) return;
    if (resetPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/admin-accounts/${encodeURIComponent(resetTarget.id)}`,
        {
          ...fetchOpts,
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: resetPassword }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to change password');
        return;
      }
      toast.success('Password updated — share it with the admin through a secure channel');
      setResetTarget(null);
      setResetPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  const productSelector = useMemo(
    () => (
      <select
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
        disabled={submitting}
        className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
      >
        <option value="">— product —</option>
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name} ({p.slug})
          </option>
        ))}
      </select>
    ),
    [products, productId, submitting],
  );

  if (!isRoot) {
    return (
      <p className="text-sm text-zinc-500">
        Child admin list is available only to the root administrator.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Child admins: bug bounty per product, competitions, mockup designers. Root admin via
          env token is not listed here.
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
          {canManageAccounts ? (
            <Button type="button" size="sm" onClick={startCreate}>
              Create admin
            </Button>
          ) : null}
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No child admins yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Login</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Product</th>
                <th className="px-3 py-2 font-medium">Created</th>
                <th className="px-3 py-2 font-medium">Last login</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="px-3 py-2 font-medium text-zinc-100">{a.login}</td>
                  <td className="px-3 py-2 text-zinc-300">{scopeKindLabel(a.scopeKind)}</td>
                  <td className="px-3 py-2 text-zinc-300">{a.productName ?? '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {new Date(a.createdAt).toLocaleString('ru-RU')}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString('ru-RU') : '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-zinc-600 text-xs"
                        onClick={() => {
                          setResetTarget(a);
                          setResetPassword('');
                        }}
                      >
                        Reset password
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="text-xs"
                        onClick={() => void handleDelete(a)}
                      >
                        Delete
                      </Button>
                    </div>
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
            <DialogTitle>New child admin</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Login must be unique across the admin panel. Share login and password with the owner
              through a secure channel.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <input
              type="password"
              placeholder="Password (at least 8 characters)"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setScopeKind('PRODUCT')}
                className={
                  scopeKind === 'PRODUCT'
                    ? 'flex-1 min-w-[7rem] rounded-md bg-zinc-100 px-3 py-1.5 text-sm text-zinc-900'
                    : 'flex-1 min-w-[7rem] rounded-md bg-zinc-800/80 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800'
                }
              >
                Product
              </button>
              <button
                type="button"
                onClick={() => setScopeKind('COMPETITION')}
                className={
                  scopeKind === 'COMPETITION'
                    ? 'flex-1 min-w-[7rem] rounded-md bg-zinc-100 px-3 py-1.5 text-sm text-zinc-900'
                    : 'flex-1 min-w-[7rem] rounded-md bg-zinc-800/80 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800'
                }
              >
                Competitions
              </button>
              <button
                type="button"
                onClick={() => setScopeKind('DESIGNER')}
                className={
                  scopeKind === 'DESIGNER'
                    ? 'flex-1 min-w-[7rem] rounded-md bg-violet-500/30 px-3 py-1.5 text-sm text-violet-100'
                    : 'flex-1 min-w-[7rem] rounded-md bg-zinc-800/80 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800'
                }
              >
                Designer
              </button>
            </div>

            {scopeKind === 'PRODUCT' ? productSelector : null}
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

      <Dialog
        open={resetTarget !== null}
        onOpenChange={(o) => {
          if (!o) {
            setResetTarget(null);
            setResetPassword('');
          }
        }}
      >
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {resetTarget ? (
                <>
                  Login: <span className="font-medium text-zinc-300">{resetTarget.login}</span>
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <input
            type="password"
            placeholder="New password (at least 8 characters)"
            autoComplete="new-password"
            value={resetPassword}
            onChange={(e) => setResetPassword(e.target.value)}
            disabled={submitting}
            className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              disabled={submitting}
              onClick={() => {
                setResetTarget(null);
                setResetPassword('');
              }}
            >
              Cancel
            </Button>
            <Button type="button" disabled={submitting} onClick={() => void submitReset()}>
              {submitting ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
