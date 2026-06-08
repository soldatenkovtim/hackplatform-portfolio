'use client';

import { useCallback, useEffect, useState } from 'react';
import { useBugBounty } from './bug-bounty-context';
import { BugBountyGuestStyleLeaderboardTable } from './bug-bounty-guest-style-leaderboard-table';

export { formatLeaderboardNicknameForPreview } from './bug-bounty-leaderboard-nick-preview';

type LeaderboardRow = { rank: number; displayName: string; score: number; isYou?: boolean };
type LeaderboardPayload = { rows: LeaderboardRow[]; self: LeaderboardRow | null };

/** Преatью шага «Получайте награды»: рейтинг топ-5 (без переключения на экран призоat). */
export function BugBountyHowRewardsPreview() {
  const { productSlug, participantKey } = useBugBounty();
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  const loadLeaderboard = useCallback(async () => {
    if (!participantKey) {
      setRows([]);
      setLeaderboardLoading(false);
      return;
    }
    setLeaderboardLoading(true);
    try {
      const url = `/api/bug-bounty/leaderboard?participantKey=${encodeURIComponent(participantKey)}&productSlug=${encodeURIComponent(productSlug)}`;
      const res = await fetch(url);
      if (!res.ok) {
        setRows([]);
        return;
      }
      const data = (await res.json()) as LeaderboardPayload;
      setRows((data.rows ?? []).slice(0, 5));
    } catch {
      setRows([]);
    } finally {
      setLeaderboardLoading(false);
    }
  }, [participantKey, productSlug]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-[#000]">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <BugBountyGuestStyleLeaderboardTable rows={rows} loading={leaderboardLoading} />
      </div>
    </div>
  );
}
