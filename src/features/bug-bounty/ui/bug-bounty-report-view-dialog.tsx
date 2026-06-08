'use client';

import { useCallback, useEffect, useState } from 'react';
import { Film, X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { cn } from '@/shared/lib/utils';
import type { BugBountyAttachmentMeta } from '@/shared/lib/bug-bounty/report-attachments-constants';
import { BugBountyModeratorCommentPlate } from './bug-bounty-moderator-comment-plate';
import {
  bugBountyReportDialogShellContentClassName,
  bugBountyReportFieldTextClass,
  formatReportDialogDate,
  formatReportDialogTime,
  reportAttachmentRowClassName,
  reportDescriptionFieldShellClass,
  reportDialogBodyFont,
  reportDialogHeaderBadgeClassName,
  reportFieldOuterClass,
  reportInputSurfaceClass,
} from './bug-bounty-report-shell';

type ReportDetail = {
  id: string;
  title: string;
  description: string;
  status: string;
  statusLabel: string;
  hasAdminThreadMessage: boolean;
  threadOpen: boolean;
  rejectionComment: string | null;
  createdAt: string;
  reviewedAt: string | null;
  attachments: BugBountyAttachmentMeta[];
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participantKey: string;
  reportId: string | null;
  onOpenInThread?: (reportId: string) => void;
};

function attachmentSrc(reportId: string, fileId: string, participantKey: string): string {
  const q = new URLSearchParams({ participantKey });
  return `/api/bug-bounty/my-attachments/${encodeURIComponent(reportId)}/${encodeURIComponent(fileId)}?${q}`;
}

function formatReviewedLine(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function BugBountyReportViewDialog({
  open,
  onOpenChange,
  participantKey,
  reportId,
  onOpenInThread,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ReportDetail | null>(null);

  const reset = useCallback(() => {
    setReport(null);
    setError(null);
    setLoading(false);
  }, []);

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  useEffect(() => {
    if (!open || !reportId) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setReport(null);
    const q = new URLSearchParams({ participantKey });
    void fetch(`/api/bug-bounty/my-reports/${encodeURIComponent(reportId)}?${q}`)
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          report?: ReportDetail & { hasAdminThreadMessage?: boolean; threadOpen?: boolean };
        };
        if (!res.ok) {
          throw new Error(body.error ?? 'Failed to load');
        }
        if (!body.report) {
          throw new Error('Empty response');
        }
        const raw = body.report;
        const normalized: ReportDetail = {
          ...raw,
          hasAdminThreadMessage: Boolean(raw.hasAdminThreadMessage),
          threadOpen: raw.threadOpen !== false,
        };
        return normalized;
      })
      .then((r) => {
        if (!cancelled) setReport(r);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, reportId, participantKey]);

  const created = report ? new Date(report.createdAt) : null;
  const isPendingReport = report?.status === 'PENDING';
  const isAwaitingReport = report?.status === 'AWAITING_RESPONSE';
  const isRejectedReport = report?.status === 'REJECTED';
  const isAcceptedReport =
    report?.status === 'ACCEPTED' || report?.status === 'QA_ACCEPTED';
  const statusColorClass =
    report?.status === 'ACCEPTED'
      ? 'text-[var(--Colors-Status-Success-Base)]'
      : report?.status === 'REJECTED'
        ? 'text-[#F25555]'
        : report?.status === 'AWAITING_RESPONSE'
          ? 'text-[#FFDC4F]'
          : 'text-[rgba(255,255,255,0.72)]';

  const headerBadgeShell = cn(
    reportDialogBodyFont,
    'inline-flex shrink-0 items-center justify-center rounded-[var(--Radius-radius-2,2px)] px-3 py-1.5 font-normal leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] [font-size:var(--Font-Size-14,14px)]',
  );

  /** Плашка at шапке: PENDING — серый «Проatеряется»; REJECTED — красный «Не принят»; принят — зелёный «Принят»; иначе «Репорт». */
  const headerBadgeLabel = !report
    ? 'Report'
    : isAwaitingReport
      ? 'Awaiting response'
      : isPendingReport
        ? 'Under review'
        : isRejectedReport
          ? 'Rejected'
          : isAcceptedReport
            ? 'Accepted'
            : 'Report';

  const headerBadgeClassName = !report
    ? reportDialogHeaderBadgeClassName
    : isAwaitingReport
      ? cn(headerBadgeShell, 'bg-[rgba(255,220,79,0.16)] text-[#FFDC4F]')
      : isPendingReport
        ? cn(
            headerBadgeShell,
            'bg-[rgba(255,255,255,0.10)] text-[rgba(255,255,255,0.62)]',
          )
        : isRejectedReport
          ? cn(headerBadgeShell, 'bg-[rgba(242,85,85,0.18)] text-[#F25555]')
          : isAcceptedReport
            ? cn(headerBadgeShell, 'bg-[var(--Brand-BG)] text-[var(--Colors-Status-Success-Base)]')
            : reportDialogHeaderBadgeClassName;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        hideCloseButton
        overlayClassName="bg-black/55 backdrop-blur-[40px]"
        className={bugBountyReportDialogShellContentClassName}
      >
        <DialogTitle className="sr-only">
          {report ? `${headerBadgeLabel}: ${report.title}` : 'View submitted report'}
        </DialogTitle>

        <div className="mt-1 flex w-full min-w-0 shrink-0 items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center">
            <span className={headerBadgeClassName}>{headerBadgeLabel}</span>
            {created ? (
              <div className="ml-[var(--Spacing-spacing-12,12px)] flex min-w-0 items-center">
                <span
                  className={cn(
                    reportDialogBodyFont,
                    'shrink-0 overflow-hidden text-right text-ellipsis font-normal leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] [font-size:var(--Font-Size-12,12px)]',
                  )}
                >
                  {formatReportDialogDate(created)}
                </span>
                <span
                  className={cn(
                    reportDialogBodyFont,
                    'mx-1 shrink-0 overflow-hidden text-ellipsis font-semibold leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--Wrapper-A12,rgba(255,255,255,0.20))] [font-size:var(--Font-Size-12,12px)]',
                  )}
                  aria-hidden
                >
                  ·
                </span>
                <span
                  className={cn(
                    reportDialogBodyFont,
                    'shrink-0 overflow-hidden text-ellipsis whitespace-nowrap font-normal leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] [font-size:var(--Font-Size-12,12px)]',
                  )}
                >
                  {formatReportDialogTime(created)}
                </span>
              </div>
            ) : loading ? (
              <span
                className={cn(
                  reportDialogBodyFont,
                  'ml-[var(--Spacing-spacing-12,12px)] text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.40)]',
                )}
              >
                Loading…
              </span>
            ) : null}
          </div>
          {isAcceptedReport ? (
            <span
              className={cn(
                reportDialogBodyFont,
                'shrink-0 font-semibold leading-5 tracking-[-0.2px] text-white [font-size:13px]',
              )}
            >
              +1 point
            </span>
          ) : null}
          <DialogClose asChild>
            <button
              type="button"
              className="flex shrink-0 items-center justify-center rounded-sm border-0 bg-transparent p-0 text-white outline-none transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
              style={{
                width: 'var(--spacing-l, 20px)',
                height: 'var(--spacing-l, 20px)',
              }}
              aria-label="Close"
            >
              <X
                aria-hidden
                className="shrink-0"
                strokeWidth={2}
                style={{
                  width: 'var(--spacing-l, 20px)',
                  height: 'var(--spacing-l, 20px)',
                }}
              />
            </button>
          </DialogClose>
        </div>

        {report && !loading ? (
          <div className="flex w-full min-w-0 shrink-0 flex-col gap-0.5">
            {!isPendingReport &&
            !isAwaitingReport &&
            !isRejectedReport &&
            !isAcceptedReport ? (
              <p
                className={cn(
                  reportDialogBodyFont,
                  'text-[13px] font-semibold leading-5 tracking-[-0.2px]',
                  statusColorClass,
                )}
              >
                {report.statusLabel}
              </p>
            ) : null}
            {report.reviewedAt ? (
              <p
                className={cn(
                  reportDialogBodyFont,
                  'text-[11px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.40)]',
                )}
              >
                Reviewed: {formatReviewedLine(report.reviewedAt)}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex w-full min-w-0 flex-col gap-[var(--Spacing-spacing-12,12px)] overflow-y-auto overflow-x-hidden overscroll-contain pt-[var(--Spacing-spacing-8,8px)]">
          {error ? (
            <p className={cn(reportDialogBodyFont, 'text-[13px] font-normal leading-5 text-[#EF5541]')}>
              {error}
            </p>
          ) : null}

          {loading && !report ? (
            <>
              <div className={cn(reportInputSurfaceClass, 'box-border flex min-h-[56px] w-full shrink-0 items-center')}>
                <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
              </div>
              <div className={reportFieldOuterClass}>
                <div className={reportDescriptionFieldShellClass}>
                  <div className="flex min-h-0 flex-1 flex-col gap-2">
                    <div className="h-3 w-full animate-pulse rounded bg-white/10" />
                    <div className="h-3 w-full animate-pulse rounded bg-white/10" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-white/10" />
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {!loading && report ? (
            <>
              <div className={cn(reportInputSurfaceClass, 'box-border flex min-h-[56px] w-full shrink-0 items-center')}>
                <p
                  className={cn(
                    bugBountyReportFieldTextClass,
                    'min-h-0 w-full border-0 p-0 leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] [font-size:var(--Font-Size-14,14px)]',
                  )}
                >
                  {report.title}
                </p>
              </div>

              <div className={reportFieldOuterClass}>
                <div className={reportDescriptionFieldShellClass}>
                  <p
                    className={cn(
                      bugBountyReportFieldTextClass,
                      'box-border min-h-0 w-full min-w-0 flex-1 overflow-y-auto border-0 p-0 whitespace-pre-wrap break-words leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] [font-size:var(--Font-Size-12,12px)]',
                    )}
                  >
                    {report.description}
                  </p>
                </div>

                {report.threadOpen ? (
                  <div className="mt-3 flex w-full min-w-0 flex-col self-stretch">
                    {isAwaitingReport ? (
                      <BugBountyModeratorCommentPlate className="w-full min-w-0 flex-col items-stretch">
                        <span
                          className={cn(
                            reportDialogBodyFont,
                            'text-[13px] font-semibold leading-5 tracking-[-0.2px] text-[#FFDC4F]',
                          )}
                        >
                          Awaiting response: moderator requested clarification on the report
                        </span>
                      </BugBountyModeratorCommentPlate>
                    ) : null}
                    {(report.hasAdminThreadMessage || isAwaitingReport) && onOpenInThread ? (
                      <div
                        className={cn(
                          'flex w-full min-w-0 flex-col items-start gap-[20px] self-stretch',
                          isAwaitingReport && 'mt-3',
                        )}
                      >
                        {created ? (
                          <p
                            className={cn(
                              reportDialogBodyFont,
                              'text-[12px] font-normal leading-4 tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]',
                            )}
                          >
                            <span className="text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.50))]">
                              Sent{' '}
                            </span>
                            {formatReportDialogDate(created)}
                            <span className="mx-1 text-[var(--Wrapper-A12,rgba(255,255,255,0.20))]" aria-hidden>
                              ·
                            </span>
                            {formatReportDialogTime(created)}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onOpenInThread(report.id)}
                          className={cn(
                            'inline-flex w-max max-w-full shrink-0 items-center justify-center self-start',
                            'gap-[var(--Spacing-spacing-6,6px)] rounded-[var(--Radius-radius-2,2px)]',
                            'bg-[var(--Background-Gray-High,rgba(44,44,46,0.85))] px-[var(--Spacing-spacing-14,14px)] py-[var(--Spacing-spacing-8,8px)]',
                            'opacity-[var(--Opacity-stateDefault,1)] backdrop-blur-[12px]',
                            'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
                            'text-center font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-100,#FFF)] [font-size:var(--Font-Size-14,14px)]',
                            'transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
                          )}
                        >
                          Go to chat
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {report.attachments.length > 0 ? (
                  <ul className="flex w-full flex-col gap-2">
                    {report.attachments.map((a) => {
                      const src = attachmentSrc(report.id, a.id, participantKey);
                      return (
                        <li
                          key={a.id}
                          className={reportAttachmentRowClassName}
                        >
                          {a.kind === 'image' ? (
                            <a href={src} target="_blank" rel="noopener noreferrer" className="block">
                              <div className="relative mx-auto max-h-[min(50dvh,360px)] w-full overflow-hidden rounded-md bg-black/40">
                                {/* eslint-disable-next-line @next/next/no-img-element -- API URL with auth query */}
                                <img
                                  src={src}
                                  alt={a.name}
                                  className="max-h-[min(50dvh,360px)] w-full object-contain"
                                />
                              </div>
                              <p className="truncate pt-1 text-center text-xs text-white/50">{a.name}</p>
                            </a>
                          ) : (
                            <div className="p-1">
                              <div className="mb-2 flex items-center gap-2 text-sm text-white/70">
                                <Film className="size-4 shrink-0 opacity-80" aria-hidden />
                                <span className="min-w-0 truncate">{a.name}</span>
                              </div>
                              <video
                                src={src}
                                controls
                                className="max-h-[min(50dvh,360px)] w-full rounded-md bg-black"
                                preload="metadata"
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}

                {report.status === 'REJECTED' && report.rejectionComment ? (
                  <BugBountyModeratorCommentPlate className="mt-0 w-full min-w-0 self-stretch">
                    <span className="sr-only">Moderator comment: </span>
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-words font-[family-name:var(--font-inter)] text-xs font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.72)]">
                      {report.rejectionComment}
                    </span>
                  </BugBountyModeratorCommentPlate>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
