'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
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

type RulesSectionDraft = { title: string; body: string };

type SeasonRow = {
  id: string;
  slug: string;
  name: string;
  startsAt: string;
  endsAt: string | null;
  isActive: boolean;
  reportsCount: number;
  participantsCount: number;
  adminsCount: number;
};

type Props = {
  productId: string;
  productSlug: string;
  /** Если true, показывать кнопки создать/удалить и редактировать (для root и продуктового админа). */
  canManage: boolean;
};

type ServerError = {
  error?: string;
  code?: 'INVALID_RANGE' | 'OVERLAP' | 'CONFIRM_REQUIRED';
  conflictingSeasonName?: string;
  currentReportsCount?: number;
  currentParticipantsCount?: number;
};

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  // YYYY-MM-DDTHH:MM в локальном TZ для <input type="datetime-local">
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Вкладка управления сезонами продукта. Видна root и продуктовому админу.
 * Сезон активен, если startsAt <= now и (endsAt is null или endsAt > now).
 */
export function AdminSeasonsTab({ productId, productSlug, canManage }: Props) {
  const [rows, setRows] = useState<SeasonRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SeasonRow | null>(null);

  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [rulesSections, setRulesSections] = useState<RulesSectionDraft[]>([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [rulesDragIndex, setRulesDragIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState<
    | {
        message: string;
        currentReportsCount: number;
        currentParticipantsCount: number;
        body: { slug: string; name: string; startsAt: string; endsAt: string | null };
        seasonId: string;
      }
    | null
  >(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/seasons`,
        fetchOpts,
      );
      const data = (await res.json()) as { error?: string; seasons?: SeasonRow[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load seasons');
        return;
      }
      setRows(data.seasons ?? []);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadRules = useCallback(async () => {
    setRulesLoading(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/rules`,
        fetchOpts,
      );
      const data = (await res.json()) as {
        sections?: { title: string; body: string }[];
      };
      if (res.ok) {
        setRulesSections(
          (data.sections ?? []).map((s) => ({ title: s.title, body: s.body })),
        );
      }
    } finally {
      setRulesLoading(false);
    }
  }, [productId]);

  const saveRules = async (): Promise<boolean> => {
    const nonEmpty = rulesSections.filter((s) => s.title.trim() || s.body.trim());
    for (let i = 0; i < nonEmpty.length; i++) {
      if (!nonEmpty[i].title.trim()) {
        toast.error(`Rule ${i + 1}: title cannot be empty`);
        return false;
      }
      if (!nonEmpty[i].body.trim()) {
        toast.error(`Rule ${i + 1}: text cannot be empty`);
        return false;
      }
    }
    const res = await fetch(
      `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/rules`,
      {
        ...fetchOpts,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: nonEmpty }),
      },
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      toast.error(data.error ?? 'Failed to save rules');
      return false;
    }
    return true;
  };

  const startCreate = () => {
    setSlug('');
    setName('');
    setStartsAt(toLocalInput(new Date().toISOString()));
    setEndsAt('');
    setCreateOpen(true);
    void loadRules();
  };

  const startEdit = (s: SeasonRow) => {
    setSlug(s.slug);
    setName(s.name);
    setStartsAt(toLocalInput(s.startsAt));
    setEndsAt(toLocalInput(s.endsAt));
    setEditTarget(s);
    void loadRules();
  };

  const submitCreate = async () => {
    const startIso = fromLocalInput(startsAt);
    if (!startIso) {
      toast.error('Specify start date');
      return;
    }
    const endIso = endsAt ? fromLocalInput(endsAt) : null;
    setSubmitting(true);
    try {
      const rulesOk = await saveRules();
      if (!rulesOk) return;

      const res = await fetch(
        `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/seasons`,
        {
          ...fetchOpts,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: slug.trim(),
            name: name.trim(),
            startsAt: startIso,
            endsAt: endIso,
          }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as ServerError;
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to create season');
        return;
      }
      toast.success('Season created, rules saved');
      setCreateOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const sendPatch = useCallback(
    async (
      seasonId: string,
      body: { slug: string; name: string; startsAt: string; endsAt: string | null; confirm?: boolean },
    ) => {
      const res = await fetch(
        `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/seasons/${encodeURIComponent(seasonId)}`,
        {
          ...fetchOpts,
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const data = (await res.json().catch(() => ({}))) as ServerError;
      return { ok: res.ok, status: res.status, data };
    },
    [productId],
  );

  const submitEdit = async () => {
    if (!editTarget) return;
    const startIso = fromLocalInput(startsAt);
    if (!startIso) {
      toast.error('Specify start date');
      return;
    }
    const endIso = endsAt ? fromLocalInput(endsAt) : null;
    const body = { slug: slug.trim(), name: name.trim(), startsAt: startIso, endsAt: endIso };
    setSubmitting(true);
    try {
      const rulesOk = await saveRules();
      if (!rulesOk) return;

      const { ok, status, data } = await sendPatch(editTarget.id, body);
      if (ok) {
        toast.success('Season updated, rules saved');
        setEditTarget(null);
        await load();
        return;
      }
      // Сервер просит явное подтверждение: новые даты закроют идущий сезон.
      // Открываем модалку с предупреждением; пользователь либо отменяет, либо подтверждает.
      if (status === 409 && data.code === 'CONFIRM_REQUIRED') {
        setConfirmPayload({
          message: data.error ?? 'Confirm date change',
          currentReportsCount: data.currentReportsCount ?? 0,
          currentParticipantsCount: data.currentParticipantsCount ?? 0,
          body,
          seasonId: editTarget.id,
        });
        return;
      }
      toast.error(data.error ?? 'Failed to update');
    } finally {
      setSubmitting(false);
    }
  };

  const submitConfirmedEdit = async () => {
    if (!confirmPayload) return;
    setSubmitting(true);
    try {
      const { ok, data } = await sendPatch(confirmPayload.seasonId, {
        ...confirmPayload.body,
        confirm: true,
      });
      if (!ok) {
        toast.error(data.error ?? 'Failed to update');
        return;
      }
      toast.success('Season updated');
      setConfirmPayload(null);
      setEditTarget(null);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (s: SeasonRow) => {
    if (
      !window.confirm(
        `Delete season "${s.name}"? It must not contain reports or season admins.`,
      )
    ) {
      return;
    }
    const res = await fetch(
      `/api/bug-bounty/admin/products/${encodeURIComponent(productId)}/seasons/${encodeURIComponent(s.id)}`,
      { ...fetchOpts, method: 'DELETE' },
    );
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? 'Failed to delete');
      return;
    }
    toast.success('Season deleted');
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Product seasons. Active season is the one whose window <code className="text-zinc-300">[startsAt, endsAt)</code>{' '}
          includes now.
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
          {canManage ? (
            <Button type="button" size="sm" onClick={startCreate}>
              Create season
            </Button>
          ) : null}
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No seasons yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Season</th>
                <th className="px-3 py-2 font-medium">Slug</th>
                <th className="px-3 py-2 font-medium">Start</th>
                <th className="px-3 py-2 font-medium">End</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Reports</th>
                <th className="px-3 py-2 font-medium">Participants</th>
                <th className="px-3 py-2 font-medium">Admins</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="px-3 py-2 font-medium text-zinc-100">{s.name}</td>
                  <td className="px-3 py-2 font-mono text-xs text-zinc-400">{s.slug}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-300">
                    {new Date(s.startsAt).toLocaleString('ru-RU')}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-300">
                    {s.endsAt ? new Date(s.endsAt).toLocaleString('ru-RU') : '∞'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <span
                      className={
                        s.isActive
                          ? 'rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200'
                          : 'rounded bg-zinc-700/30 px-2 py-0.5 text-xs text-zinc-400'
                      }
                    >
                      {s.isActive ? 'Active' : 'Archive'}
                    </span>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{s.reportsCount}</td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{s.participantsCount}</td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">{s.adminsCount}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/bug-bounty/${encodeURIComponent(productSlug)}/${encodeURIComponent(s.slug)}`}
                        className="rounded-md border border-zinc-600 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                      >
                        Open
                      </Link>
                      {canManage ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="border-zinc-600 text-xs"
                            onClick={() => startEdit(s)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="text-xs"
                            onClick={() => void handleDelete(s)}
                          >
                            Delete
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={createOpen || editTarget !== null}
        onOpenChange={(o) => {
          if (!o) {
            setCreateOpen(false);
            setEditTarget(null);
          }
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Edit season' : 'New season'}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Active season is computed from dates. To close a season now, set end date
              to right now. Season windows for one product must not overlap.
            </DialogDescription>
          </DialogHeader>
          {editTarget?.isActive ? (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-200">
              This season is currently running. It has {editTarget.participantsCount} participants and
              {' '}{editTarget.reportsCount} reports. Changes take effect immediately.
            </div>
          ) : null}
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Slug (season-2)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <input
              type="text"
              placeholder="Name (Season 2)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs text-zinc-500">
                Start date
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  disabled={submitting}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
                />
              </label>
              <label className="block text-xs text-zinc-500">
                End date (empty — open-ended)
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  disabled={submitting}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-zinc-200">Participation rules</h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Shown to participants on the Bug Bounty page. Empty — default rules.
                </p>
              </div>
              {rulesSections.length === 0 ? (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-zinc-700 text-xs text-zinc-300"
                    disabled={submitting || rulesLoading}
                    onClick={() =>
                      setRulesSections([
                        { title: '1. Participants', body: 'All users who registered for the contest.' },
                        { title: '2. What counts as a bug', body: 'Any reproducible error: feature failures, incorrect display, auth issues, content typos.' },
                        { title: '3. Report requirements', body: 'Title and detailed bug description. Screenshots and video welcome. Duplicates do not count. Deliberate attacks on the platform lead to disqualification.' },
                        { title: '4. Scoring system', body: 'After initial report approval +1 point in rating; final rejection removes the point. Duplicates and unapproved reports earn no points. Organizers may adjust scores with justification.' },
                        { title: '5. Duration and organizer decisions', body: 'Set the new season dates here. Organizer decisions are final and not subject to appeal.' },
                      ])
                    }
                  >
                    Fill template
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-zinc-700 text-xs text-zinc-300"
                    disabled={submitting || rulesLoading}
                    onClick={() => setRulesSections([{ title: '', body: '' }])}
                  >
                    <Plus className="mr-1 size-3" />
                    From scratch
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-xs text-zinc-500"
                  disabled={submitting}
                  onClick={() => setRulesSections([])}
                >
                  Clear all
                </Button>
              )}
            </div>

            {rulesLoading ? (
              <p className="py-2 text-xs text-zinc-500">Loading rules…</p>
            ) : rulesSections.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-700 bg-zinc-950/30 px-4 py-3 text-center text-xs text-zinc-500">
                No custom rules — participants see default text.
              </div>
            ) : (
              <div className="space-y-2">
                {rulesSections.map((section, index) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={() => setRulesDragIndex(index)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (rulesDragIndex === null || rulesDragIndex === index) return;
                      setRulesSections((prev) => {
                        const next = [...prev];
                        const [moved] = next.splice(rulesDragIndex, 1);
                        next.splice(index, 0, moved);
                        return next;
                      });
                      setRulesDragIndex(index);
                    }}
                    onDragEnd={() => setRulesDragIndex(null)}
                    className={`flex items-start gap-1.5 rounded-md border p-2 transition-colors ${
                      rulesDragIndex === index
                        ? 'border-zinc-500 bg-zinc-800/80'
                        : 'border-zinc-800 bg-zinc-950/40'
                    }`}
                  >
                    <button
                      type="button"
                      className="mt-1 shrink-0 cursor-grab text-zinc-600 hover:text-zinc-400 active:cursor-grabbing"
                      tabIndex={-1}
                      aria-label="Drag"
                    >
                      <GripVertical className="size-3.5" />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={section.title}
                        onChange={(e) =>
                          setRulesSections((prev) =>
                            prev.map((s, i) =>
                              i === index ? { ...s, title: e.target.value } : s,
                            ),
                          )
                        }
                        placeholder="Title (e.g. 5. Duration)"
                        maxLength={200}
                        disabled={submitting}
                        className="h-8 w-full rounded border border-zinc-700 bg-zinc-950 px-2 text-xs font-medium text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500"
                      />
                      <textarea
                        value={section.body}
                        onChange={(e) =>
                          setRulesSections((prev) =>
                            prev.map((s, i) =>
                              i === index ? { ...s, body: e.target.value } : s,
                            ),
                          )
                        }
                        placeholder="Rule text…"
                        rows={2}
                        maxLength={5000}
                        disabled={submitting}
                        className="w-full resize-y rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRulesSections((prev) => prev.filter((_, i) => i !== index))
                      }
                      disabled={submitting}
                      className="mt-1 shrink-0 rounded p-0.5 text-zinc-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                      aria-label="Delete section"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setRulesSections((prev) => [
                      ...prev,
                      { title: `${prev.length + 1}. `, body: '' },
                    ])
                  }
                  disabled={submitting}
                  className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
                >
                  <Plus className="size-3" />
                  Add item
                </button>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              disabled={submitting}
              onClick={() => {
                setCreateOpen(false);
                setEditTarget(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void (editTarget ? submitEdit() : submitCreate())}
            >
              {submitting ? 'Saving…' : editTarget ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmPayload !== null}
        onOpenChange={(o) => {
          if (!o) setConfirmPayload(null);
        }}
      >
        <DialogContent className="border-amber-500/30 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-200">Close running season?</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {confirmPayload?.message}
            </DialogDescription>
          </DialogHeader>
          {confirmPayload ? (
            <div className="rounded-md border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-100">
              Season currently has {confirmPayload.currentParticipantsCount} participants
              and {confirmPayload.currentReportsCount} reports. After the change the product
              will temporarily have no active season — users will see &quot;no active
              season&quot;. If you plan a break between seasons, create the next season first
              with contiguous dates.
            </div>
          ) : null}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              disabled={submitting}
              onClick={() => setConfirmPayload(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={submitting}
              onClick={() => void submitConfirmedEdit()}
            >
              {submitting ? 'Saving…' : 'Yes, close season'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
