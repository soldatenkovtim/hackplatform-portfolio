'use client';

import { cn } from '@/shared/lib/utils';
import {
  BugBountyGuestStyleLeaderboardTable,
  type GuestStyleLeaderboardRow,
} from './bug-bounty-guest-style-leaderboard-table';
import { BugBountyRatingSeasonSelectorDesktop } from './bug-bounty-rating-season-selector-desktop';
import type { PublicSeasonOption } from './bug-bounty-rating-season-shared';
import { BugBountySeasonCountdownFlip } from './bug-bounty-season-countdown-flip';

type Props = {
  seasons: PublicSeasonOption[];
  selectedSeasonId: string | null;
  onSelectSeason: (seasonId: string) => void;
  upcomingStartsAtIso: string;
  rows: GuestStyleLeaderboardRow[];
  loading: boolean;
  className?: string;
};

/**
 * Пауза между seasonами (ПК): flip-таймер сatерху, преatью таблицы ниже — Figma 1002:7159.
 */
export function BugBountySeasonGapDesktop({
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
        'flex w-full min-w-0 flex-col items-center gap-10',
        className,
      )}
    >
      <BugBountySeasonCountdownFlip
        targetStartsAtIso={upcomingStartsAtIso}
        className="w-full max-w-[min(100%,747px)]"
      />
      <div className="w-full min-w-0 max-w-[747px]">
        <BugBountyGuestStyleLeaderboardTable
          rows={rows}
          loading={loading}
          title=""
          titleClassName="hidden"
          belowTitle={
            seasons.length > 0 ? (
              <div className="w-full min-w-0">
                <BugBountyRatingSeasonSelectorDesktop
                  seasons={seasons}
                  selectedSeasonId={selectedSeasonId}
                  onSelectSeason={onSelectSeason}
                  disableSwitch={seasons.length < 2}
                />
              </div>
            ) : null
          }
        />
      </div>
    </div>
  );
}
