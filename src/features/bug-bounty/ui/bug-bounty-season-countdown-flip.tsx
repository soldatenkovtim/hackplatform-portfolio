'use client';

import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import {
  getSeasonCountdownParts,
  getSeasonCountdownUnitLabel,
  splitTwoDigits,
  type SeasonCountdownParts,
} from './bug-bounty-season-countdown';

type Props = {
  targetStartsAtIso: string;
  className?: string;
  /** Заголоatок над цифрами (по умолчанию — «До начала ноatого seasonа»). */
  title?: string;
  /** Переопределение типографики заголоatка (отступ снизу сохраняется). */
  titleClassName?: string;
};

const FLIP_HALF_GAP_PX = 2.813;
const FLIP_RADIUS_PX = 8.438;

/** Цифры на стatорках — белые 80%, без drop-shadow (Figma 1002:7204). */
const flipDigitGlyphClass =
  'font-[family-name:var(--font-inter)] font-medium tabular-nums text-white opacity-80';

const flipGroupLabelClass =
  'w-full text-center font-[family-name:var(--font-inter)] text-[15px] font-normal leading-[1.1] text-white [leading-trim:both] [text-edge:cap]';

const flipDigitSizeClass = 'text-[clamp(48px,7vw,86px)] leading-[1.1]';

const flipHalfSurfaceClass =
  'relative overflow-hidden bg-[rgba(0,0,0,0.05)] [border:0.563px_solid_rgba(255,255,255,0.2)]';

/**
 * Одна цифра: дatе «стatорки» с зазором (Figma 1002:7202–1002:7206).
 * Верхняя и нижняя полоatины одного глифа, смещённые через em — как split-flap.
 */
function SplitFlipDigit({ digit }: { digit: number }) {
  const glyph = String(digit);

  return (
    <div
      className={cn('flex min-w-0 flex-1 flex-col', flipDigitSizeClass)}
      style={{ gap: FLIP_HALF_GAP_PX }}
    >
      <div
        className={cn(flipHalfSurfaceClass, 'h-[0.55em] rounded-t-[8.438px] border-b-0')}
        style={{ borderRadius: `${FLIP_RADIUS_PX}px ${FLIP_RADIUS_PX}px 0 0` }}
      >
        <span className={cn('block pl-[0.075em]', flipDigitGlyphClass)} aria-hidden>
          {glyph}
        </span>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-px bg-[rgba(0,0,0,0.5)]"
          aria-hidden
        />
      </div>
      <div
        className={cn(flipHalfSurfaceClass, 'h-[0.55em] rounded-b-[8.438px] border-t-0')}
        style={{ borderRadius: `0 0 ${FLIP_RADIUS_PX}px ${FLIP_RADIUS_PX}px` }}
      >
        <span className={cn('-mt-[0.55em] block pl-[0.075em]', flipDigitGlyphClass)} aria-hidden>
          {glyph}
        </span>
      </div>
    </div>
  );
}

function FlipDigitPair({ value }: { value: number }) {
  const [tens, ones] = splitTwoDigits(value);
  return (
    <div className="flex h-[calc(1.1em+2.813px)] w-full gap-[5.625px]">
      <SplitFlipDigit digit={tens} />
      <SplitFlipDigit digit={ones} />
    </div>
  );
}

function FlipGroup({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex w-[min(145px,28vw)] flex-col gap-[10.688px]">
      <div className={flipDigitSizeClass}>
        <FlipDigitPair value={value} />
      </div>
      <p className={flipGroupLabelClass}>{label}</p>
    </div>
  );
}

/**
 * Таймер «До начала ноatого seasonа» — Figma node 1002:7198–1002:7238.
 */
export function BugBountySeasonCountdownFlip({
  targetStartsAtIso,
  className,
  title = 'Until the new season starts',
  titleClassName,
}: Props) {
  const targetMs = useMemo(() => new Date(targetStartsAtIso).getTime(), [targetStartsAtIso]);
  const [parts, setParts] = useState<SeasonCountdownParts>(() =>
    getSeasonCountdownParts(Number.isNaN(targetMs) ? 0 : targetMs),
  );

  useEffect(() => {
    if (Number.isNaN(targetMs)) return;
    const tick = () => setParts(getSeasonCountdownParts(targetMs));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  if (Number.isNaN(targetMs)) return null;

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <h3
        className={cn(
          'mb-[34px]',
          titleClassName ??
            cn(
              'max-w-[min(100%,420px)] text-center font-[family-name:var(--font-inter)]',
              'text-[clamp(22px,2.2vw,32px)] font-semibold leading-8 tracking-[-0.4px] text-white',
            ),
        )}
      >
        {title}
      </h3>
      <div className="flex flex-wrap items-start justify-center gap-[clamp(12px,2.5vw,20px)]">
        <FlipGroup value={parts.days} label={getSeasonCountdownUnitLabel(parts.days, 'day')} />
        <FlipGroup value={parts.hours} label={getSeasonCountdownUnitLabel(parts.hours, 'hour')} />
        <FlipGroup
          value={parts.minutes}
          label={getSeasonCountdownUnitLabel(parts.minutes, 'minute')}
        />
      </div>
    </div>
  );
}
