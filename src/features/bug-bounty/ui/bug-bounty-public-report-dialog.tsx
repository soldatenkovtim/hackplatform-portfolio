'use client';

import { Film } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { cn } from '@/shared/lib/utils';
import type { BugBountyAttachmentMeta } from '@/shared/lib/bug-bounty/report-attachments-constants';

export type PublicAcceptedReport = {
  id: string;
  displayName: string;
  title: string;
  description: string;
  status: string;
  statusLabel: string;
  createdAt: string;
  reviewedAt: string | null;
  acceptedAt: string;
  attachments: BugBountyAttachmentMeta[];
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: PublicAcceptedReport | null;
};

function publicAttachmentSrc(reportId: string, fileId: string): string {
  return `/api/bug-bounty/public-attachments/${encodeURIComponent(reportId)}/${encodeURIComponent(fileId)}`;
}

export function BugBountyPublicReportDialog({ open, onOpenChange, report }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex max-h-[min(90dvh,calc(100dvh-1.5rem))] w-[calc(100vw-1.25rem)] max-w-[393px] flex-col gap-0 overflow-hidden border border-white/10 bg-[#121214] p-6 text-white md:max-h-[min(85dvh,calc(100dvh-2rem))] md:w-full md:max-w-[560px] md:p-8',
          'left-1/2 top-3 -translate-x-1/2 translate-y-0 sm:top-6 md:top-[8%]',
          '[&>button]:right-6 [&>button]:top-6 md:[&>button]:right-8 md:[&>button]:top-8',
        )}
      >
        {report ? (
          <>
            <DialogHeader className="shrink-0 space-y-1.5 pr-12 text-left md:pr-14">
              <DialogTitle className="text-lg font-semibold leading-tight text-white">
                {report.title}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="text-sm text-white/55">
                  <span className="text-white/80">{report.displayName}</span>
                  <span className="text-white/35"> · </span>
                  <span>{report.statusLabel}</span>
                  <span className="text-white/35">
                    {' · '}
                    {new Date(report.createdAt).toLocaleString('en-US', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {report.reviewedAt ? (
                    <span className="mt-1 block text-white/40">
                      Reviewed:{' '}
                      {new Date(report.reviewedAt).toLocaleString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  ) : null}
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-contain pr-0.5">
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-white/45">
                  Description
                </p>
                <p className="whitespace-pre-wrap break-words text-[15px] leading-[1.5] text-white/90">
                  {report.description}
                </p>
              </div>

              {report.attachments.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-white/45">
                    Attachments
                  </p>
                  <ul className="flex flex-col gap-3">
                    {report.attachments.map((a) => {
                      const src = publicAttachmentSrc(report.id, a.id);
                      return (
                        <li
                          key={a.id}
                          className="overflow-hidden rounded-lg border border-white/10 bg-black/30"
                        >
                          {a.kind === 'image' ? (
                            <a href={src} target="_blank" rel="noopener noreferrer" className="block">
                              {/* eslint-disable-next-line @next/next/no-img-element -- attachments from public API */}
                              <img
                                src={src}
                                alt={a.name}
                                className="max-h-[min(50dvh,360px)] w-full object-contain"
                              />
                            </a>
                          ) : (
                            <div className="p-3">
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
                          {a.kind === 'image' ? (
                            <p className="truncate px-2 py-1.5 text-center text-xs text-white/50">
                              {a.name}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <DialogHeader>
            <DialogTitle className="text-white">Report</DialogTitle>
          </DialogHeader>
        )}
      </DialogContent>
    </Dialog>
  );
}
