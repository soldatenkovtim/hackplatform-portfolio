'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Film, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/utils';
import {
  BUG_BOUNTY_CHUNK_THRESHOLD,
  MAX_BUG_BOUNTY_FILES,
  isAllowedBugBountyMime,
  maxBytesForMime,
} from '@/shared/lib/bug-bounty/report-attachments-constants';
import type { BugBountyAttachmentMeta } from '@/shared/lib/bug-bounty/report-attachments-constants';
import { uploadFileInChunks } from '@/shared/lib/bug-bounty/upload-in-chunks';
import { reportAttachmentRowClassName, reportDialogBodyFont } from './bug-bounty-report-shell';

function BugBountyThreadSendPlaneIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={17}
      height={17}
      viewBox="0 0 17 17"
      fill="none"
      className={cn('h-[15.034px] w-[15.431px] shrink-0', className)}
      aria-hidden
    >
      <path
        d="M15.7582 8.01878L3.11868 8.01878M2.06554 0.61473L15.3209 7.04156C16.1372 7.43734 16.1372 8.60022 15.3209 8.996L2.06555 15.4228C1.15747 15.8631 0.192269 14.9349 0.59677 14.0103L3.02762 8.45408C3.14903 8.17658 3.14903 7.86098 3.02762 7.58348L0.59677 2.02725C0.19227 1.10268 1.15747 0.17445 2.06554 0.61473Z"
        stroke="#ABABAB"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </svg>
  );
}

function BugBountyThreadAttachmentClipIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={17}
      viewBox="0 0 16 17"
      fill="none"
      className={cn('h-[16.378px] w-[15.391px] shrink-0 text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]', className)}
      aria-hidden
    >
      <path
        d="M12.4044 4.16661C12.4043 3.48335 12.133 2.82811 11.6499 2.34488C11.1666 1.8616 10.5109 1.58971 9.8274 1.58965C9.14385 1.58965 8.48824 1.86154 8.00489 2.34488L2.83854 7.51123C2.03914 8.31068 1.58974 9.39465 1.58965 10.5252C1.58965 11.6559 2.03904 12.7404 2.83854 13.5399C3.63809 14.3395 4.72256 14.7888 5.85328 14.7888C6.98392 14.7888 8.06853 14.3394 8.86802 13.5399L14.0344 8.37359C14.3448 8.06351 14.848 8.06335 15.1583 8.37359C15.4687 8.68398 15.4687 9.18789 15.1583 9.49829L9.99195 14.6646C8.89436 15.7622 7.40548 16.3784 5.85328 16.3785C4.30111 16.3785 2.81224 15.7621 1.71461 14.6646C0.616954 13.567 1.15657e-08 12.0775 0 10.5252C9.53358e-05 8.973 0.617039 7.4841 1.71461 6.38653L6.88096 1.22018C7.66239 0.438905 8.72239 -8.23296e-09 9.8274 0C10.9324 6.24316e-05 11.9924 0.438813 12.7738 1.22018C13.5552 2.00155 13.9939 3.06159 13.994 4.16661C13.994 5.27176 13.5553 6.33236 12.7738 7.11382L7.60748 12.2802C7.14229 12.7453 6.51113 13.0066 5.85328 13.0067C5.19546 13.0067 4.56431 12.7452 4.09908 12.2802C3.63382 11.8149 3.37179 11.1832 3.37179 10.5252C3.37188 9.86735 3.63391 9.23617 4.09908 8.771L9.26543 3.60465C9.57583 3.29457 10.0791 3.29441 10.3894 3.60465C10.6998 3.91504 10.6998 4.41896 10.3894 4.72935L5.22301 9.8957C5.05601 10.0628 4.96153 10.289 4.96143 10.5252C4.96143 10.7615 5.05591 10.9883 5.22301 11.1555C5.39015 11.3226 5.61691 11.417 5.85328 11.417C6.08957 11.417 6.31647 11.3226 6.48355 11.1555L11.6499 5.98912C12.1331 5.5058 12.4044 4.85002 12.4044 4.16661Z"
        fill="currentColor"
      />
    </svg>
  );
}

const ACCEPT_THREAD_FILES =
  'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';

function formatSupportHeaderTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${date}\u00a0\u25aa\u00a0${time}`;
}

function BugBountySupportAvatarMark() {
  return (
    <div
      className={cn(
        'flex h-8 w-8 shrink-0 flex-col items-start gap-[10px] rounded-[1.524px] bg-[var(--Wrapper-A12,rgba(255,255,255,0.20))] p-[2px]',
      )}
    >
      <div className="flex size-[27.429px] shrink-0 items-center justify-center [aspect-ratio:1/1]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={28}
          height={28}
          viewBox="0 0 28 28"
          fill="none"
          className="h-[27.429px] w-[27.429px] shrink-0"
          aria-hidden
        >
          <path
            d="M7.42773 8.57136C7.42773 6.90428 8.08998 5.30549 9.26878 4.12669C10.4476 2.94789 12.0464 2.28564 13.7134 2.28564C15.3805 2.28564 16.9793 2.94789 18.1581 4.12669C19.3369 5.30549 19.9992 6.90428 19.9992 8.57136C19.9992 10.2384 19.3369 11.8372 18.1581 13.016C16.9793 14.1948 15.3805 14.8571 13.7134 14.8571C12.0464 14.8571 10.4476 14.1948 9.26878 13.016C8.08998 11.8372 7.42773 10.2384 7.42773 8.57136ZM3.42773 21.7142C3.42773 20.1987 4.02977 18.7452 5.10141 17.6736C6.17305 16.602 7.6265 15.9999 9.14202 15.9999H18.2849C19.8004 15.9999 21.2539 16.602 22.3255 17.6736C23.3971 18.7452 23.9992 20.1987 23.9992 21.7142V25.1428H3.42773V21.7142Z"
            fill="white"
          />
        </svg>
      </div>
    </div>
  );
}

type ThreadMsg = {
  id: string;
  authorKind: string;
  body: string;
  attachments: BugBountyAttachmentMeta[];
  createdAt: string;
  adminLogin: string | null;
};

type LocalAttachment = {
  file: File;
  previewUrl: string;
};

export type BugBountyReportThreadPanelProps = {
  reportId: string;
  participantKey: string;
  onThreadChanged?: () => void;
  className?: string;
};

function attachmentSrc(reportId: string, fileId: string, participantKey: string): string {
  const q = new URLSearchParams({ participantKey });
  return `/api/bug-bounty/my-attachments/${encodeURIComponent(reportId)}/${encodeURIComponent(fileId)}?${q}`;
}

/** Сообщение модератора: аyesптиatный блок до 744px, 20px inset, Brand-BG. */
const bugBountyThreadModeratorBubbleClass = cn(
  'box-border flex w-max max-w-[min(100%,744px)] shrink-0 flex-col items-stretch justify-start gap-[10px] rounded-[2px]',
  'p-[20px]',
  'min-w-0 bg-[var(--Brand-BG,rgba(120,99,246,0.12))]',
);

/** Отatет memberа: как у модератора по сетке, Wrapper-A8, padding 20px 26px, gap 10px (Figma). */
const bugBountyThreadParticipantBubbleClass = cn(
  'box-border flex w-max max-w-[min(100%,744px)] shrink-0 flex-col items-stretch justify-start gap-[10px] rounded-[2px]',
  'px-[26px] py-5',
  'min-w-0 bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))]',
);

/**
 * ПК: карточка 784×632 (Figma), серый фон.
 * Мобилка: без отдельного серого блока — на atсю atысоту колонки, поле atatоyes у нижнего края atьюпорта.
 */
const bugBountyThreadChatShellClass = cn(
  'box-border flex w-full flex-col overflow-hidden min-h-0',
  'max-md:h-full max-md:max-h-none max-md:flex-1 max-md:max-w-none max-md:rounded-none max-md:bg-transparent',
  'md:mx-auto md:max-w-[784px] md:rounded-[2px] md:h-[632px] md:max-h-[min(632px,calc(100dvh-16rem))]',
  'md:bg-[var(--Background-Gray-Medium,rgba(28,28,31,0.95))]',
);

function ThreadMessageAttachments({
  reportId,
  participantKey,
  items,
}: {
  reportId: string;
  participantKey: string;
  items: BugBountyAttachmentMeta[];
}) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-1 flex min-w-0 max-w-full flex-col gap-2">
      {items.map((a) => {
        const src = attachmentSrc(reportId, a.id, participantKey);
        return (
          <li key={a.id} className={cn(reportAttachmentRowClassName, 'min-w-0 max-w-full')}>
            {a.kind === 'image' ? (
              <a href={src} target="_blank" rel="noopener noreferrer" className="block min-w-0">
                <div className="relative mx-auto max-h-[min(40dvh,280px)] w-full overflow-hidden rounded-md bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element -- API URL with auth query */}
                  <img
                    src={src}
                    alt={a.name}
                    className="max-h-[min(40dvh,280px)] w-full object-contain"
                  />
                </div>
                <p className="truncate pt-1 text-center text-[11px] text-white/50">{a.name}</p>
              </a>
            ) : (
              <div className="min-w-0 p-1">
                <div className="mb-2 flex items-center gap-2 text-[12px] text-white/70">
                  <Film className="size-4 shrink-0 opacity-80" aria-hidden />
                  <span className="min-w-0 truncate">{a.name}</span>
                </div>
                <video
                  src={src}
                  controls
                  className="max-h-[min(40dvh,280px)] w-full rounded-md bg-black"
                  preload="metadata"
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Chat по репорту для праatой колонки кабиnoа: скролл сообщений + поле atatоyes.
 * Заголоatок «Chat с поддержкой» и atыход — у родителя (`BugBountyLeaderboard`).
 */
export function BugBountyReportThreadPanel({
  reportId,
  participantKey,
  onThreadChanged,
  className,
}: BugBountyReportThreadPanelProps) {
  const [messages, setMessages] = useState<ThreadMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<LocalAttachment[]>([]);
  const [sending, setSending] = useState(false);
  const [reportStatus, setReportStatus] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<LocalAttachment[]>([]);
  pendingRef.current = pending;
  /** Защита от гонки: отatет старого fetch не перезаписыatает состояние после смены reportId. */
  const targetReportIdRef = useRef(reportId);
  targetReportIdRef.current = reportId;

  const applyThreadPayload = useCallback(
    (requestedId: string, rawMessages: unknown, rawStatus: unknown) => {
      if (requestedId !== targetReportIdRef.current) return;
      const raw = Array.isArray(rawMessages) ? rawMessages : [];
      setMessages(
        raw.map((m) => {
          const row = m as Omit<ThreadMsg, 'attachments'> & { attachments?: unknown };
          return {
            ...row,
            attachments: Array.isArray(row.attachments) ? row.attachments : [],
          };
        }),
      );
      setReportStatus(typeof rawStatus === 'string' ? rawStatus : null);
      setLoadError(null);
    },
    [],
  );

  const fetchThread = useCallback(
    async (opts: { silent?: boolean; toastOnError?: boolean }) => {
      const requestedId = targetReportIdRef.current;
      if (!opts.silent) {
        setLoading(true);
        setLoadError(null);
      }
      try {
        const qs = new URLSearchParams({ participantKey }).toString();
        const res = await fetch(
          `/api/bug-bounty/my-reports/${encodeURIComponent(requestedId)}/thread?${qs}`,
          { cache: 'no-store' },
        );
        const text = await res.text();
        let data: { error?: string; messages?: unknown; reportStatus?: unknown };
        try {
          data = text.trim() ? (JSON.parse(text) as typeof data) : {};
        } catch {
          if (requestedId !== targetReportIdRef.current) return;
          const looksHtml = /<DOCTYPE|<html[\s>]/i.test(text.slice(0, 200));
          const msg = looksHtml
            ? `Server returned an error page (HTTP ${res.status}) instead of JSON. Most often Prisma crashed (for example, missing attachments column). Run on server: npx prisma migrate deploy`
            : `Could not parse server response as JSON (HTTP ${res.status}).`;
          setLoadError(msg);
          if (opts.toastOnError !== false && !opts.silent) toast.error(msg);
          return;
        }
        if (!res.ok) {
          if (requestedId !== targetReportIdRef.current) return;
          const msg =
            typeof data.error === 'string' && data.error.trim()
              ? data.error.trim()
              : res.status >= 500
                ? 'Server error while loading chat. If code was recently updated, the DB migration may be missing on server (attachments field for thread messages).'
                : 'Failed to load chat';
          setLoadError(msg);
          if (opts.toastOnError !== false && !opts.silent) toast.error(msg);
          return;
        }
        applyThreadPayload(requestedId, data.messages, data.reportStatus);
      } catch {
        if (requestedId !== targetReportIdRef.current) return;
        const msg = 'Network error while loading chat';
        setLoadError(msg);
        if (opts.toastOnError !== false && !opts.silent) toast.error(msg);
      } finally {
        if (!opts.silent && requestedId === targetReportIdRef.current) {
          setLoading(false);
        }
      }
    },
    [participantKey, applyThreadPayload],
  );

  const load = useCallback(async () => {
    await fetchThread({ silent: false, toastOnError: true });
  }, [fetchThread]);

  const silentRefetch = useCallback(async () => {
    await fetchThread({ silent: true, toastOnError: false });
  }, [fetchThread]);

  useEffect(() => {
    void load();
  }, [reportId, participantKey, load]);

  const threadTerminal = reportStatus === 'ACCEPTED' || reportStatus === 'REJECTED';

  useEffect(() => {
    if (threadTerminal) return;
    const t = window.setInterval(() => void silentRefetch(), 15_000);
    return () => window.clearInterval(t);
  }, [threadTerminal, silentRefetch]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') void silentRefetch();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [silentRefetch]);

  useEffect(() => {
    return () => {
      for (const p of pendingRef.current) {
        URL.revokeObjectURL(p.previewUrl);
      }
    };
  }, []);

  const canReply = reportStatus === 'AWAITING_RESPONSE';

  const lastSupportMessageAt = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].authorKind === 'ADMIN') {
        return messages[i].createdAt;
      }
    }
    return null;
  }, [messages]);

  const supportTimeLabel = lastSupportMessageAt ? formatSupportHeaderTime(lastSupportMessageAt) : '';

  const revokePending = useCallback((list: LocalAttachment[]) => {
    for (const p of list) {
      URL.revokeObjectURL(p.previewUrl);
    }
  }, []);

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const next: LocalAttachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files.item(i);
      if (!file) continue;
      const mime = (file.type || '').trim().toLowerCase();
      if (!isAllowedBugBountyMime(mime)) {
        toast.error(`File "${file.name}": only images and videos are allowed, same as report creation`);
        continue;
      }
      const maxB = maxBytesForMime(mime);
      if (file.size > maxB) {
        toast.error(`File "${file.name}" is too large`);
        continue;
      }
      next.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    if (next.length === 0) return;
    setPending((prev) => {
      const merged = [...prev, ...next];
      if (merged.length > MAX_BUG_BOUNTY_FILES) {
        toast.error(`No more than ${MAX_BUG_BOUNTY_FILES} files per message`);
        const allowed = merged.slice(0, MAX_BUG_BOUNTY_FILES);
        const dropped = merged.slice(MAX_BUG_BOUNTY_FILES);
        revokePending(dropped);
        return allowed;
      }
      return merged;
    });
  };

  const removePendingAt = (index: number) => {
    setPending((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return copy;
    });
  };

  const send = async () => {
    const t = draft.trim();
    if ((!t && pending.length === 0) || !canReply) return;
    setSending(true);
    try {
      const uploadIds: string[] = [];
      for (let i = 0; i < pending.length; i++) {
        const { file } = pending[i];
        if (file.size <= BUG_BOUNTY_CHUNK_THRESHOLD) continue;
        try {
          const id = await uploadFileInChunks(file, participantKey);
          uploadIds.push(id);
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Failed to upload file';
          toast.error(`«${file.name}»: ${msg}`);
          return;
        }
      }

      const fd = new FormData();
      fd.append('body', t);
      for (const { file } of pending) {
        if (file.size <= BUG_BOUNTY_CHUNK_THRESHOLD) {
          fd.append('files', file);
        }
      }
      for (const id of uploadIds) {
        fd.append('uploadIds', id);
      }

      const qs = new URLSearchParams({ participantKey }).toString();
      const res = await fetch(`/api/bug-bounty/my-reports/${encodeURIComponent(reportId)}/thread?${qs}`, {
        method: 'POST',
        body: fd,
        cache: 'no-store',
      });
      const rawText = await res.text();
      let data: { error?: string; reportStatus?: string | null };
      try {
        data = rawText.trim() ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        toast.error(
          `Server returned non-JSON (HTTP ${res.status}). Check DB migrations and server logs.`,
        );
        return;
      }
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to send');
        return;
      }
      revokePending(pending);
      setPending([]);
      setDraft('');
      if (typeof data.reportStatus === 'string') {
        setReportStatus(data.reportStatus);
      }
      await load();
      onThreadChanged?.();
    } finally {
      setSending(false);
    }
  };

  const canSend = draft.trim().length > 0 || pending.length > 0;

  return (
    <section
      className={cn(
        'flex min-h-0 flex-1 flex-col overflow-hidden max-md:items-stretch md:items-center',
        className,
      )}
      aria-label="Support chat for report"
    >
      <div className={bugBountyThreadChatShellClass}>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="shrink-0 px-4 pt-[20px] md:px-6">
            <div className="flex min-w-0 items-center gap-[6px]">
              <BugBountySupportAvatarMark />
              <div className="flex min-w-0 items-baseline gap-[6px]">
                <span
                  className={cn(
                    'shrink-0 font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
                    'text-[14px] font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[#EEE]',
                  )}
                >
                  Support
                </span>
                {supportTimeLabel ? (
                  <span
                    className={cn(
                      reportDialogBodyFont,
                      'max-w-[84px] shrink-0 overflow-hidden text-ellipsis whitespace-nowrap text-[10px] font-normal leading-[var(--Font-Line-Height-12,12px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[rgba(171,171,171,0.60)]',
                    )}
                  >
                    {supportTimeLabel}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4 pb-3 pt-3 md:px-6 md:pb-4">
            {loading ? (
              <p className={cn(reportDialogBodyFont, 'text-sm text-white/45')}>Loading…</p>
            ) : (
              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
                {loadError ? (
                  <div
                    className={cn(
                      reportDialogBodyFont,
                      'shrink-0 rounded-[2px] border border-[#EF5541]/35 bg-[#EF5541]/10 px-3 py-2.5 text-[13px] leading-5 text-[#ffc9c9]',
                    )}
                  >
                    <p className="text-white/90">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => void load()}
                      className="mt-2 rounded-[2px] bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
                    >
                      Retry loading
                    </button>
                  </div>
                ) : null}
                <ul className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
                {messages.length === 0 ? (
                  <li className={cn(reportDialogBodyFont, 'text-sm text-white/45')}>No messages yet</li>
                ) : (
                  messages.map((m) =>
                    m.authorKind === 'ADMIN' ? (
                      <li key={m.id} className="flex w-full min-w-0 justify-start">
                        <div className={bugBountyThreadModeratorBubbleClass}>
                          <span className={cn(reportDialogBodyFont, 'shrink-0 text-[11px] text-white/45')}>
                            {new Date(m.createdAt).toLocaleString('en-US')} · Moderator
                            {m.adminLogin ? ` (${m.adminLogin})` : ''}
                          </span>
                          {m.body ? (
                            <p
                              className={cn(
                                reportDialogBodyFont,
                                'min-w-0 whitespace-pre-wrap break-words text-[13px] leading-5 text-white/90',
                              )}
                            >
                              {m.body}
                            </p>
                          ) : null}
                          <ThreadMessageAttachments
                            reportId={reportId}
                            participantKey={participantKey}
                            items={m.attachments}
                          />
                        </div>
                      </li>
                    ) : (
                      <li key={m.id} className="flex w-full min-w-0 justify-end">
                        <div className={bugBountyThreadParticipantBubbleClass}>
                          <span className={cn(reportDialogBodyFont, 'shrink-0 text-[11px] text-white/45')}>
                            {new Date(m.createdAt).toLocaleString('en-US')} · You
                          </span>
                          {m.body ? (
                            <p
                              className={cn(
                                reportDialogBodyFont,
                                'min-w-0 whitespace-pre-wrap break-words text-[13px] leading-5 text-white/90',
                              )}
                            >
                              {m.body}
                            </p>
                          ) : null}
                          <ThreadMessageAttachments
                            reportId={reportId}
                            participantKey={participantKey}
                            items={m.attachments}
                          />
                        </div>
                      </li>
                    ),
                  )
                )}
                </ul>
              </div>
            )}

            {canReply ? (
              <div className="flex shrink-0 flex-col gap-2">
                {pending.length > 0 ? (
                  <ul className="flex flex-wrap gap-2 pl-0.5">
                    {pending.map((p, idx) => (
                      <li
                        key={`${p.previewUrl}-${idx}`}
                        className="relative h-14 w-14 shrink-0 overflow-hidden rounded border border-white/15 bg-black/30"
                      >
                        {p.file.type.startsWith('image/') ? (
                          // eslint-disable-next-line @next/next/no-img-element -- blob preview
                          <img src={p.previewUrl} alt="" className="size-full object-cover" />
                        ) : (
                          <div className="flex size-full items-center justify-center text-[10px] text-white/50">
                            Video
                          </div>
                        )}
                        <button
                          type="button"
                          aria-label="Remove attachment"
                          className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded bg-black/70 text-white hover:bg-black/90"
                          onClick={() => removePendingAt(idx)}
                        >
                          <X className="size-3.5" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="flex shrink-0 items-center gap-[19.74px]">
                  <div
                    className={cn(
                      'relative isolate flex h-12 w-full max-w-[672px] min-w-0 flex-1 items-center rounded-[2px]',
                      'bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))] py-2 pl-3 pr-11',
                    )}
                  >
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      rows={1}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          if (canSend && !sending) void send();
                        }
                      }}
                      className={cn(
                        reportDialogBodyFont,
                        'max-h-12 min-h-0 w-full min-w-0 resize-none overflow-y-auto border-0 bg-transparent text-[13px] leading-5 text-white',
                        'placeholder:text-[rgba(255,255,255,0.35)] focus:outline-none focus-visible:outline-none',
                      )}
                      placeholder="Write a message"
                      disabled={sending}
                    />
                    <button
                      type="button"
                      className={cn(
                        'absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-sm p-0.5',
                        'text-[#ABABAB] transition hover:text-white/90 disabled:cursor-not-allowed disabled:opacity-40',
                      )}
                      aria-label="Submit"
                      disabled={sending || !canSend}
                      onClick={() => void send()}
                    >
                      <BugBountyThreadSendPlaneIcon />
                    </button>
                  </div>
                  <button
                    type="button"
                    className={cn(
                      'box-border flex h-12 w-[48.259px] shrink-0 items-center justify-center rounded-[2px]',
                      'bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))] py-[14px] pl-[14px] pr-[14.259px]',
                      'transition hover:bg-[rgba(255,255,255,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20',
                    )}
                    aria-label="Attach file"
                    disabled={sending || pending.length >= MAX_BUG_BOUNTY_FILES}
                    onClick={() => attachmentInputRef.current?.click()}
                  >
                    <BugBountyThreadAttachmentClipIcon />
                  </button>
                  <input
                    ref={attachmentInputRef}
                    type="file"
                    className="hidden"
                    tabIndex={-1}
                    multiple
                    accept={ACCEPT_THREAD_FILES}
                    onChange={(e) => {
                      addFiles(e.target.files);
                      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className={cn(reportDialogBodyFont, 'shrink-0 text-center text-[12px] text-white/40')}>
                Response is not required or discussion is closed
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
