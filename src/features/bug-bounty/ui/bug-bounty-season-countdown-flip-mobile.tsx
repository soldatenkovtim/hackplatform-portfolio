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
};

const FLIP_HALF_GAP_PX = 1.406;
const FLIP_RADIUS_PX = 4.219;

const flipDigitGlyphClass =
  'font-[family-name:var(--font-inter)] font-medium tabular-nums text-white opacity-80';

const flipGroupLabelClass =
  'w-full text-center font-[family-name:var(--font-inter)] text-[7.594px] font-normal leading-[1.1] text-white [leading-trim:both] [text-edge:cap]';

const flipDigitSizeClass = 'text-[43.105px] leading-[1.1]';

const flipHalfSurfaceClass =
  'relative overflow-hidden bg-[rgba(0,0,0,0.05)] [border:0.281px_solid_rgba(255,255,255,0.2)]';

function SplitFlipDigitMobile({ digit }: { digit: number }) {
  const glyph = String(digit);

  return (
    <div
      className={cn('flex min-w-0 flex-1 flex-col', flipDigitSizeClass)}
      style={{ gap: FLIP_HALF_GAP_PX }}
    >
      <div
        className={cn(flipHalfSurfaceClass, 'h-[0.55em] border-b-0')}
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
        className={cn(flipHalfSurfaceClass, 'h-[0.55em] border-t-0')}
        style={{ borderRadius: `0 0 ${FLIP_RADIUS_PX}px ${FLIP_RADIUS_PX}px` }}
      >
        <span className={cn('-mt-[0.55em] block pl-[0.075em]', flipDigitGlyphClass)} aria-hidden>
          {glyph}
        </span>
      </div>
    </div>
  );
}

function FlipDigitPairMobile({ value }: { value: number }) {
  const [tens, ones] = splitTwoDigits(value);
  return (
    <div className="flex h-[calc(1.1em+1.406px)] w-full gap-[2.813px]">
      <SplitFlipDigitMobile digit={tens} />
      <SplitFlipDigitMobile digit={ones} />
    </div>
  );
}

function FlipGroupMobile({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex w-[72.281px] flex-col gap-[5.344px]">
      <div className={flipDigitSizeClass}>
        <FlipDigitPairMobile value={value} />
      </div>
      <p className={flipGroupLabelClass}>{label}</p>
    </div>
  );
}

/**
 * Мобильный flip-таймер «до ноatого seasonа» — Figma node 1032:7020–1032:7059.
 * Компактная atерсия десктопного `BugBountySeasonCountdownFlip`.
 */
export function BugBountySeasonCountdownFlipMobile({ targetStartsAtIso, className }: Props) {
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
      <div className="flex items-start justify-center gap-[10px]">
        <FlipGroupMobile value={parts.days} label={getSeasonCountdownUnitLabel(parts.days, 'day')} />
        <FlipGroupMobile value={parts.hours} label={getSeasonCountdownUnitLabel(parts.hours, 'hour')} />
        <FlipGroupMobile
          value={parts.minutes}
          label={getSeasonCountdownUnitLabel(parts.minutes, 'minute')}
        />
      </div>
    </div>
  );
}
