'use client';

import { cn } from '@/shared/lib/utils';
import {
  BugBountyMobileLeaderboardTable,
  type BugBountyMobileLeaderboardRow,
} from './bug-bounty-mobile-leaderboard-table';
import { BugBountyRatingSeasonSelectorMobile } from './bug-bounty-rating-season-selector-mobile';
import type { PublicSeasonOption } from './bug-bounty-rating-season-shared';
import { BugBountySeasonCountdownFlipMobile } from './bug-bounty-season-countdown-flip-mobile';

type Props = {
  seasons: PublicSeasonOption[];
  selectedSeasonId: string | null;
  onSelectSeason: (seasonId: string) => void;
  upcomingStartsAtIso: string;
  rows: BugBountyMobileLeaderboardRow[];
  loading: boolean;
  className?: string;
};

/**
 * Пауза между seasonами (мобилка): flip-таймер + селектор + таблица — Figma 1032:7061.
 */
export function BugBountySeasonGapMobile({
  seasons,
  selectedSeasonId,
  onSelectSeason,
  upcomingStartsAtIso,
  rows,
  loading,
  className,
}: Props) {
  return (
    <div
      className={cn(
        'flex w-full min-w-0 flex-col items-center',
        className,
      )}
    >
      <BugBountySeasonCountdownFlipMobile
        targetStartsAtIso={upcomingStartsAtIso}
        className="w-full"
      />

      <div className="mt-6 w-full min-w-0">
        {seasons.length > 0 ? (
          <BugBountyRatingSeasonSelectorMobile
            seasons={seasons}
            selectedSeasonId={selectedSeasonId}
            onSelectSeason={onSelectSeason}
            disableSwitch={seasons.length < 2}
          />
        ) : null}
      </div>

      <BugBountyMobileLeaderboardTable
        rows={rows}
        loading={loading}
        className="mt-8"
      />
    </div>
  );
}
