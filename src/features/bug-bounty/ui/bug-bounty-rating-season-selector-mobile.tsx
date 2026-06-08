'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import {
  type PublicSeasonOption,
  formatSeasonTimingNoYear,
  seasonDropdownRowTextClassMobile,
  seasonListLineLabelMobile,
  seasonPrimaryLabel,
  SeasonListRadio,
} from './bug-bounty-rating-season-shared';

export type { PublicSeasonOption } from './bug-bounty-rating-season-shared';

type Props = {
  seasons: PublicSeasonOption[];
  selectedSeasonId: string | null;
  onSelectSeason: (seasonId: string) => void;
  disableSwitch?: boolean;
  className?: string;
};

const titleL =
  'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-14,14px)] font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-white';

const titleMDates =
  'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-12,12px)] font-medium leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]';

function RatingSeasonChevronMobileIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={18}
      height={14}
      viewBox="0 0 18 14"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M4.5 2.75L9 7.25L13.5 2.75"
        stroke="white"
        strokeOpacity={0.8}
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BugBountyRatingSeasonSelectorMobile({
  seasons,
  selectedSeasonId,
  onSelectSeason,
  disableSwitch = false,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = seasons.find((s) => s.id === selectedSeasonId) ?? seasons[0] ?? null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const el = rootRef.current;
      if (!el || !(e.target instanceof Node) || el.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  if (!selected || seasons.length === 0) return null;

  const canOpenDropdown = !disableSwitch && seasons.length >= 2;

  return (
    <div ref={rootRef} className={cn('flex w-full min-w-0 flex-col items-stretch overflow-visible', className)}>
      <div className="relative flex w-full min-w-0 flex-row flex-nowrap items-stretch gap-0 overflow-visible">
        <div
          className="flex h-[46px] w-[123px] shrink-0 items-center justify-center rounded-tl-[2px] rounded-bl-[2px] bg-[var(--Background-Gray-High,rgba(44,44,46,0.85))] px-1"
          aria-hidden
        >
          <span className={cn(titleL, 'text-center')}>Season selection</span>
        </div>
        <div
          className={cn(
            'flex min-h-0 min-w-0 flex-1 flex-col self-stretch rounded-br-[2px] rounded-tr-[2px]',
            'bg-[rgba(28,28,31,0.95)] backdrop-blur-[40px] [-webkit-backdrop-filter:blur(40px)]',
          )}
        >
          <button
            type="button"
            aria-disabled={!canOpenDropdown}
            onClick={() => {
              if (!canOpenDropdown) return;
              setOpen((v) => !v);
            }}
            onKeyDown={(e) => {
              if (!canOpenDropdown) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOpen((v) => !v);
              }
            }}
            className={cn(
              'relative z-10 flex h-[46px] w-full min-w-0 shrink-0 flex-row items-center border-0 bg-transparent pl-[9px] pr-[10px]',
              canOpenDropdown ? 'cursor-pointer hover:bg-[var(--Black-Alpha-A6,rgba(4,4,5,0.06))]' : 'cursor-default',
            )}
            aria-expanded={canOpenDropdown ? open : undefined}
            aria-haspopup={canOpenDropdown ? 'listbox' : undefined}
            aria-label={selected.isActive ? 'Current season' : 'Season and period'}
          >
            <span className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden pr-1">
              {selected.isActive ? (
                <span className={cn(titleL, 'min-w-0 max-w-full truncate text-center')}>Current season</span>
              ) : (
                <span className="inline-flex min-w-0 max-w-full flex-nowrap items-center justify-center gap-x-2">
                  <span className={cn(titleL, 'min-w-0 max-w-full shrink truncate text-left')}>
                    {seasonPrimaryLabel(selected)}
                  </span>
                  <span className={cn(titleMDates, 'min-w-0 max-w-full shrink truncate text-left')}>
                    {formatSeasonTimingNoYear(selected.startsAt, selected.endsAt)}
                  </span>
                </span>
              )}
            </span>
            <span
              className={cn(
                'pointer-events-none z-20 flex h-[46px] w-[18px] shrink-0 items-center justify-center motion-safe:transition-transform motion-safe:duration-200',
                open && canOpenDropdown && 'motion-safe:rotate-180',
              )}
            >
              <RatingSeasonChevronMobileIcon className="block h-[14px] w-[18px]" />
            </span>
          </button>
        </div>

        {open && canOpenDropdown ? (
          <ul
            role="listbox"
            className={cn(
              'absolute inset-x-0 top-full z-30 mt-0 flex min-h-0 w-full min-w-0 max-h-[min(40vh,320px)] flex-col overflow-y-auto rounded-none border-0 shadow-none',
              /* Яatный rgba: токен `--Background-Gray-Medium` иногyes yesёт непрозрачный #1c1c1f — тогyes backdrop-blur незаметен. Как у ПК: 0.95 + blur 40px. */
              'bg-[rgba(28,28,31,0.95)] backdrop-blur-[40px] [-webkit-backdrop-filter:blur(40px)]',
            )}
          >
            {seasons.map((s) => {
              const isSel = s.id === selected.id;
              return (
                <li key={s.id} role="option" aria-selected={isSel} className="min-w-0 self-stretch">
                  <button
                    type="button"
                    className={cn(
                      'flex w-full min-w-0 items-center gap-[var(--Spacing-spacing-16,16px)] self-stretch rounded-[var(--Radius-radius-0,0)] py-[var(--Spacing-spacing-8,8px)] pl-[var(--Spacing-spacing-24,24px)] pr-[9px] text-left transition-colors',
                      isSel ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]',
                    )}
                    onClick={() => {
                      onSelectSeason(s.id);
                      close();
                    }}
                  >
                    <span className={seasonDropdownRowTextClassMobile} title={seasonListLineLabelMobile(s)}>
                      {seasonListLineLabelMobile(s)}
                    </span>
                    <SeasonListRadio selected={isSel} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
