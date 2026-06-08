'use client';

import { useCallback, useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';
import type { BugBountyAttachmentMeta } from '@/shared/lib/bug-bounty/report-attachments-constants';

type ThreadMsg = {
  id: string;
  authorKind: string;
  body: string;
  attachments: BugBountyAttachmentMeta[];
  createdAt: string;
  adminLogin: string | null;
};

function adminAttachmentSrc(reportId: string, fileId: string): string {
  return `/api/bug-bounty/admin/attachments/${encodeURIComponent(reportId)}/${encodeURIComponent(fileId)}`;
}

const fetchOpts: RequestInit = { credentials: 'include' };

type Props = {
  reportId: string;
  canWrite: boolean;
  onPosted: () => void | Promise<void>;
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
};

export function BugBountyAdminReportThreadBlock({
  reportId,
  canWrite,
  onPosted,
  expanded,
  onExpandedChange,
}: Props) {
  const [messages, setMessages] = useState<ThreadMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/reports/${encodeURIComponent(reportId)}/thread`,
        fetchOpts,
      );
      const data = (await res.json()) as { error?: string; messages?: ThreadMsg[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load chat');
        return;
      }
      const raw = Array.isArray(data.messages) ? data.messages : [];
      setMessages(
        raw.map((m) => {
          const row = m as ThreadMsg & { attachments?: unknown };
          return {
            ...row,
            attachments: Array.isArray(row.attachments) ? row.attachments : [],
          };
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    if (expanded) void load();
  }, [expanded, load]);

  const send = async () => {
    const t = draft.trim();
    if (!t || !canWrite) return;
    setSending(true);
    try {
      const res = await fetch(`/api/bug-bounty/admin/reports/${encodeURIComponent(reportId)}/thread`, {
        ...fetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: t }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to send');
        return;
      }
      setDraft('');
      await load();
      await onPosted();
    } finally {
      setSending(false);
    }
  };

  if (!expanded) {
    return null;
  }

  return (
    <div className="mt-3 rounded-md border border-zinc-800/90 bg-zinc-950/40 px-3 py-2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-violet-200/90">Conversation with participant</span>
        <button
          type="button"
          className="shrink-0 text-xs text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
          onClick={() => onExpandedChange(false)}
        >
          Collapse
        </button>
      </div>
      <div className="space-y-2">
        {loading ? <p className="text-xs text-zinc-500">Loading…</p> : null}
        <ul className="max-h-44 space-y-2 overflow-y-auto text-xs text-zinc-300">
          {messages.map((m) => (
            <li key={m.id} className="rounded bg-black/30 px-2 py-1.5">
              <span className="text-zinc-500">{new Date(m.createdAt).toLocaleString('ru-RU')} · </span>
              <span className="font-medium text-zinc-200">
                {m.authorKind === 'ADMIN' ? 'Moderator' : 'Participant'}
              </span>
              {m.adminLogin ? <span className="text-zinc-500"> ({m.adminLogin})</span> : null}
              {m.body ? <p className="mt-1 whitespace-pre-wrap text-zinc-300">{m.body}</p> : null}
              {m.attachments.length > 0 ? (
                <ul className="mt-2 space-y-2">
                  {m.attachments.map((a) => {
                    const src = adminAttachmentSrc(reportId, a.id);
                    return (
                      <li key={a.id} className="rounded border border-zinc-800/80 bg-black/40 p-1">
                        {a.kind === 'image' ? (
                          <a href={src} target="_blank" rel="noopener noreferrer" className="block">
                            {/* eslint-disable-next-line @next/next/no-img-element -- admin API URL with cookie auth */}
                            <img
                              src={src}
                              alt={a.name}
                              className="max-h-40 w-full rounded object-contain"
                            />
                            <p className="truncate pt-0.5 text-[10px] text-zinc-500">{a.name}</p>
                          </a>
                        ) : (
                          <div>
                            <div className="mb-1 flex items-center gap-1 text-[10px] text-zinc-400">
                              <Film className="size-3 shrink-0" aria-hidden />
                              <span className="min-w-0 truncate">{a.name}</span>
                            </div>
                            <video src={src} controls className="max-h-40 w-full rounded bg-black" preload="metadata" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
        {canWrite ? (
          <div className="flex flex-col gap-2 pt-1">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              className={cn(
                'w-full resize-y rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100',
                'placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:outline-none',
              )}
              placeholder="Message to participant…"
            />
            <Button type="button" size="sm" disabled={sending || !draft.trim()} onClick={() => void send()}>
              Send
            </Button>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">Report accepted or rejected — conversation is read-only.</p>
        )}
      </div>
    </div>
  );
}
