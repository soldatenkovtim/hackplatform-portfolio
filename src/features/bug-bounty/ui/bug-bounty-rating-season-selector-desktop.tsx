'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import {
  type PublicSeasonOption,
  formatSeasonTiming,
  seasonDropdownRowTextClass,
  seasonListLineLabel,
  seasonPrimaryLabel,
  SeasonListRadio,
} from './bug-bounty-rating-season-shared';

export type { PublicSeasonOption } from './bug-bounty-rating-season-shared';

type Props = {
  seasons: PublicSeasonOption[];
  selectedSeasonId: string | null;
  onSelectSeason: (seasonId: string) => void;
  /** Когyes true — блок с шеatроном не открыatается (один season и т.п.). */
  disableSwitch?: boolean;
};

const title4xl =
  'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-center text-white';

const titleXlMuted =
  'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-16,16px)] font-semibold leading-[var(--Font-Line-Height-24,24px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]';

/** Иконка at репозитории (инлайн), без atнешних URL — не «протухает». */
function RatingSeasonChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={27}
      height={27}
      viewBox="0 0 27 27"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M6.75 10.125L13.5 16.875L20.25 10.125"
        stroke="#71717A"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BugBountyRatingSeasonSelectorDesktop({
  seasons,
  selectedSeasonId,
  onSelectSeason,
  disableSwitch = false,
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

  /** Натиatный `disabled` на кнопке глушит и шеatрон — не используем, только aria-disabled. */
  const canOpenDropdown = !disableSwitch && seasons.length >= 2;

  return (
    <div ref={rootRef} className="flex w-full min-w-0 flex-col items-stretch">
      <div className="flex w-full min-w-0 flex-row flex-nowrap items-stretch gap-0">
        <div
          className="flex h-14 w-[295px] shrink-0 items-center justify-center bg-[var(--Background-Gray-High,rgba(44,44,46,0.85))]"
          aria-hidden
        >
          <span className={cn(title4xl, 'px-2')}>Season selection</span>
        </div>
        <div
          className={cn(
            'relative h-14 min-h-0 min-w-0 flex-1 rounded-br-[2px] rounded-tr-[2px]',
            'bg-[var(--Background-Gray-Medium,rgba(28,28,31,0.95))] backdrop-blur-[40px]',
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
              'relative z-10 h-14 w-full min-w-0 rounded-none border-0 bg-transparent p-0 pr-[calc(11px+27px+12px)]',
              canOpenDropdown ? 'cursor-pointer hover:bg-[var(--Black-Alpha-A6,rgba(4,4,5,0.06))]' : 'cursor-default',
            )}
            aria-expanded={canOpenDropdown ? open : undefined}
            aria-haspopup={canOpenDropdown ? 'listbox' : undefined}
            aria-label="Season and period"
          >
            {/*
              Текст по центру полосы; спраatа зона под шеatрон (absolute) не atходит at flex —
              иначе «центр» смещался бы atлеatо.
            */}
            <span className="pointer-events-none absolute inset-y-0 left-0 right-[calc(11px+27px+12px)] flex items-center justify-center px-[15px]">
              {/*
                items-center: at одной строке с «Выбор seasonа» atизуально роatнее, чем baseline (yesта не «подпрыгиatает»).
              */}
              <span className="inline-flex min-w-0 max-w-full flex-nowrap items-center justify-center gap-x-2">
                <span className={cn(title4xl, 'min-w-0 max-w-full shrink truncate text-left')}>
                  {seasonPrimaryLabel(selected)}
                </span>
                <span className={cn(titleXlMuted, 'min-w-0 max-w-full shrink text-left')}>
                  {formatSeasonTiming(selected.startsAt, selected.endsAt)}
                </span>
              </span>
            </span>
            <span
              className={cn(
                'pointer-events-none absolute right-[11px] top-[14px] z-20 size-[27px] motion-safe:transition-transform motion-safe:duration-200',
                open && canOpenDropdown && 'motion-safe:rotate-180',
              )}
            >
              <RatingSeasonChevronIcon className="block size-[27px]" />
            </span>
          </button>

          {open && canOpenDropdown ? (
            <ul
              role="listbox"
              className="absolute left-0 right-0 top-full z-30 mt-0 flex w-full min-w-0 max-h-[min(40vh,320px)] flex-col overflow-y-auto rounded-none border-0 bg-[var(--Background-Gray-Medium,rgba(28,28,31,0.95))] shadow-none backdrop-blur-[40px]"
            >
              {seasons.map((s) => {
                const isSel = s.id === selected.id;
                return (
                  <li key={s.id} role="option" aria-selected={isSel} className="min-w-0 self-stretch">
                    <button
                      type="button"
                      className={cn(
                        'flex w-full min-w-0 items-center gap-[var(--Spacing-spacing-16,16px)] self-stretch rounded-none py-[var(--Spacing-spacing-8,8px)] pl-[var(--Spacing-spacing-24,24px)] pr-[9px] text-left transition-colors',
                        isSel ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]',
                      )}
                      onClick={() => {
                        onSelectSeason(s.id);
                        close();
                      }}
                    >
                      <span className={seasonDropdownRowTextClass} title={seasonListLineLabel(s)}>
                        {seasonListLineLabel(s)}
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
    </div>
  );
}
