'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { HeroDotTexture } from '@/shared/ui/hero-dot-texture';
import { cn } from '@/shared/lib/utils';
import { BugBountyMobilePlatformFooter } from './bug-bounty-mobile-platform-footer';
import {
  bugBountyMobileGuestScrollTopClass,
  useBugBountyPlatformChrome,
} from './bug-bounty-platform-chrome';
import { BugBountyMobileLeaderboardTable } from './bug-bounty-mobile-leaderboard-table';

type Row = { rank: number; displayName: string; score: number; isYou?: boolean };
type LeaderboardPayload = { rows: Row[]; self: Row | null };

type DisplayRow = Row & { showYou: boolean };

type Props = {
  participantKey: string;
  productSlug: string;
};

/** Демо-yesнные как at Figma 663:84440 — только при `?previewRating=1` (локально, без memberоat at БД). */
const PREVIEW_RATING_TOP: Row[] = [
  { rank: 1, displayName: 'Tim', score: 2 },
  { rank: 2, displayName: 'Max', score: 1 },
  { rank: 3, displayName: 'Ilya', score: 1 },
  { rank: 4, displayName: 'Andrey', score: 1 },
  { rank: 5, displayName: 'Zhenya', score: 1 },
];
const PREVIEW_RATING_SELF: Row = { rank: 52, displayName: 'Masha', score: 0 };

function isPreviewRatingQuery(): boolean {
  if (typeof window === 'undefined') return false;
  if (process.env.NODE_ENV === 'production') return false;
  return new URLSearchParams(window.location.search).get('previewRating') === '1';
}

/**
 * Гостеatой экран «Rating» для `/bugbounty/core-platform` (мобилка), макет Figma node 663:84440.
 * Данные: GET /api/bug-bounty/leaderboard. Пустую таблицу можно обойти: **`?previewRating=1`** — макетные строки без БД.
 */
export function BugBountyGuestRatingScreen({ participantKey, productSlug }: Props) {
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const [rows, setRows] = useState<Row[]>([]);
  const [self, setSelf] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (isPreviewRatingQuery()) {
      setRows(PREVIEW_RATING_TOP);
      setSelf(PREVIEW_RATING_SELF);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const q = new URLSearchParams({ participantKey, productSlug });
      const res = await fetch(`/api/bug-bounty/leaderboard?${q}`);
      if (!res.ok) {
        toast.error('Failed to load rating');
        return;
      }
      const data = (await res.json()) as LeaderboardPayload;
      setRows(data.rows ?? []);
      setSelf(data.self ?? null);
    } finally {
      setLoading(false);
    }
  }, [participantKey, productSlug]);

  useEffect(() => {
    void load();
  }, [load]);

  const apiSendsIsYou = rows.length === 0 || rows.some((r) => typeof r.isYou === 'boolean');
  const youreInTopFive = apiSendsIsYou
    ? rows.some((r) => r.isYou === true)
    : Boolean(
        self &&
          rows.some((r) => r.rank === self.rank && r.displayName === self.displayName),
      );
  const showSelfRow = Boolean(self && !youreInTopFive);

  const displayRows: DisplayRow[] = useMemo(() => {
    const list: DisplayRow[] = rows.map((r) => ({
      ...r,
      showYou:
        r.isYou === true ||
        (!!self && r.rank === self.rank && r.displayName === self.displayName),
    }));
    if (showSelfRow && self) {
      list.push({ ...self, showYou: true });
    }
    return list;
  }, [rows, self, showSelfRow]);


  return (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden bg-black text-white md:static md:min-h-screen',
        'max-md:fixed max-md:left-0 max-md:right-0 max-md:bottom-0 max-md:overflow-y-auto',
        platformChromeActive ? bugBountyMobileGuestScrollTopClass : 'max-md:top-0',
      )}
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
    >
      <HeroDotTexture className="h-[420px] md:h-[560px]" />
      <div
        className={cn(
          'relative z-10 mx-auto flex w-full max-w-[393px] flex-1 flex-col px-5 pt-[calc(24px+env(safe-area-inset-top,0px))]',
          platformChromeActive
            ? 'pb-[max(24px,env(safe-area-inset-bottom,0px))]'
            : 'pb-[calc(69px+1.25rem+env(safe-area-inset-bottom,0px))]',
        )}
      >
        <h1 className="text-center font-[family-name:var(--font-inter-tight)] text-[24px] font-semibold uppercase leading-8 tracking-[-0.4px] text-white">
          Rating
        </h1>

        <BugBountyMobileLeaderboardTable rows={displayRows} loading={loading} className="mt-8" />
      </div>
      <BugBountyMobilePlatformFooter />
    </div>
  );
}
