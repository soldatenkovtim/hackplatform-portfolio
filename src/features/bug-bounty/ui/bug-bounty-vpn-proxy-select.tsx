'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import type { BugBountyVpnAnswer } from '@/shared/lib/bug-bounty/report-questionnaire';
import { vpnAnswerLabel } from '@/shared/lib/bug-bounty/report-questionnaire';
import {
  reportDesktopWizardFieldErrorShellClass,
  reportDesktopWizardSingleLineShellClass,
  reportDialogBodyFont,
  reportInputSurfaceClass,
} from './bug-bounty-report-shell';

type Props = {
  value: BugBountyVpnAnswer | '';
  onChange: (v: BugBountyVpnAnswer) => void;
  disabled?: boolean;
  /** Подпись atместо «Выберите atариант», пока значение не atыбрано (мобильный мастер). */
  emptyHint?: string;
  /** Доп. классы на плашку (мобильный мастер: `reportInputSurfaceClass`). */
  surfaceClassName?: string;
  /** Ниже и плотнее, как поля мобильного мастера (`min-h` 52). */
  compact?: boolean;
  invalid?: boolean;
};

const OPTIONS: BugBountyVpnAnswer[] = ['no', 'yes'];

function ChevronIcon({ className, open }: { className?: string; open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={27}
      height={27}
      viewBox="0 0 27 27"
      fill="none"
      className={cn(
        'block size-[27px] motion-safe:transition-transform motion-safe:duration-200',
        open && 'motion-safe:rotate-180',
        className,
      )}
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

/**
 * Выбор «Да / Нет» at стиле полосы seasonа на десктопе: шеatрон, atыпаyesющий список.
 * В `compact` — плашка как у полей мобильного мастера.
 */
export function BugBountyVpnProxySelect({
  value,
  onChange,
  disabled = false,
  emptyHint,
  surfaceClassName,
  compact = false,
  invalid = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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

  const display =
    value === 'yes' || value === 'no' ? vpnAnswerLabel(value) : (emptyHint ?? 'Select an option');

  return (
    <div ref={rootRef} className="flex w-full min-w-0 flex-col items-stretch">
      <div
        className={cn(
          compact
            ? cn(
                'relative box-border flex w-full min-w-0 rounded-[var(--Radius-radius-2,2px)]',
                reportInputSurfaceClass,
                'min-h-[52px] items-stretch !py-2.5',
                surfaceClassName,
              )
            : cn(
                'relative w-full min-w-0',
                reportDesktopWizardSingleLineShellClass,
                invalid && reportDesktopWizardFieldErrorShellClass,
                open && 'z-40',
              ),
        )}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            setOpen((v) => !v);
          }}
          aria-invalid={invalid ? true : undefined}
          className={cn(
            reportDialogBodyFont,
            compact
              ? cn(
                  'relative z-10 flex w-full min-w-0 items-center border-0 bg-transparent py-0 pl-0 pr-[calc(11px+27px+12px)] text-left',
                  'min-h-0 flex-1 self-stretch text-[14px] font-normal leading-5 tracking-[-0.2px] text-white',
                  disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-white/[0.03]',
                )
              : cn(
                  'relative z-10 flex h-full min-h-0 w-full min-w-0 flex-1 items-center border-0 bg-transparent p-0 pr-[calc(11px+27px+12px)] text-left',
                  'text-[13px] font-normal leading-[13px] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-white',
                  disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                ),
          )}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label="Is VPN or proxy used"
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              value !== 'yes' && value !== 'no' && 'text-[rgba(255,255,255,0.42)]',
            )}
          >
            {display}
          </span>
        </button>
        <span className="pointer-events-none absolute right-[11px] top-1/2 z-20 -translate-y-1/2">
          <ChevronIcon open={open} />
        </span>

        {open && !disabled ? (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full z-30 mt-0 flex max-h-[min(40vh,200px)] w-full min-w-0 flex-col overflow-y-auto rounded-[var(--Radius-radius-2,2px)] border-0 bg-[#2B2B2B] shadow-lg ring-1 ring-white/10"
          >
            {OPTIONS.map((opt) => {
              const sel = value === opt;
              return (
                <li key={opt} role="option" aria-selected={sel} className="min-w-0 self-stretch">
                  <button
                    type="button"
                    className={cn(
                      'flex w-full min-w-0 items-center px-[var(--Spacing-spacing-12,12px)] py-3 text-left text-sm text-white transition-colors',
                      sel ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]',
                    )}
                    onClick={() => {
                      onChange(opt);
                      close();
                    }}
                  >
                    {vpnAnswerLabel(opt)}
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
