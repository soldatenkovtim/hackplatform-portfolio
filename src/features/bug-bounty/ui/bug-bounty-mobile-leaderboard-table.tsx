'use client';

import { cn } from '@/shared/lib/utils';
import { truncateMobileRatingNickname } from '@/shared/lib/mobile-rating-nickname';

export type BugBountyMobileLeaderboardRow = {
  rank: number;
  displayName: string;
  score: number;
  showYou?: boolean;
};

type Props = {
  rows: BugBountyMobileLeaderboardRow[];
  loading: boolean;
  emptyMessage?: string;
  className?: string;
};

/**
 * Мобильная таблица рейтинга (Figma 663:84440) — общая для гостя и аatторизоatанного кабиnoа.
 */
export function BugBountyMobileLeaderboardTable({
  rows,
  loading,
  emptyMessage = 'No one has scored points for accepted bugs yet',
  className,
}: Props) {
  return (
    <div className={cn('mx-auto w-full max-w-[353px]', className)}>
      <div className="flex items-center justify-between font-[family-name:var(--font-inter)] text-[10px] font-medium uppercase leading-none tracking-[-0.16px] text-white/[0.56]">
        <span className="w-[48px] shrink-0 text-center">Rank</span>
        <span className="min-w-0 flex-1 text-center">Participant</span>
        <span className="w-10 shrink-0 text-right">Points</span>
      </div>

      <ul className="mt-4 flex w-full flex-col gap-[10px]">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <li
                key={`sk-${i}`}
                className="mx-auto flex min-h-[48px] w-full max-w-[353px] animate-pulse items-center rounded-[2px] bg-[#222223] px-[15px] py-2.5"
              >
                <span className="h-4 w-6 rounded bg-white/10" />
                <span className="mx-auto h-4 w-24 rounded bg-white/10" />
                <span className="h-4 w-8 rounded bg-white/10" />
              </li>
            ))
          : rows.length === 0
            ? (
                <li className="mx-auto rounded-[2px] bg-[#222223] px-4 py-6 text-center font-[family-name:var(--font-inter)] text-[13px] leading-5 tracking-[-0.2px] text-white/50">
                  {emptyMessage}
                </li>
              )
            : (
                rows.map((row) => {
                  const name = truncateMobileRatingNickname(row.displayName);
                  const showYou = row.showYou === true;
                  return (
                    <li
                      key={`${row.rank}-${row.displayName}-${showYou ? 'you' : ''}`}
                      className="mx-auto flex min-h-[48px] w-full max-w-[353px] items-center rounded-[2px] bg-[#222223] px-[15px] py-2.5"
                    >
                      <div className="flex w-[48px] shrink-0 items-baseline justify-start gap-1 pl-[2px]">
                        <span className="text-center font-[family-name:var(--font-inter)] text-[15px] font-normal leading-[22px] tracking-[-0.09px] text-white tabular-nums">
                          {row.rank}
                        </span>
                        {showYou ? (
                          <span className="font-[family-name:var(--font-inter)] text-[11px] font-medium leading-none tracking-[-0.16px] text-white/[0.56]">
                            You
                          </span>
                        ) : null}
                      </div>
                      <p
                        className="min-w-0 flex-1 truncate px-2 text-center font-[family-name:var(--font-inter)] text-[15px] font-normal leading-[22px] tracking-[-0.09px] text-white"
                        title={row.displayName}
                      >
                        {name}
                      </p>
                      <span className="w-10 shrink-0 text-right font-[family-name:var(--font-inter)] text-[15px] font-normal leading-[22px] tracking-[-0.09px] text-white tabular-nums">
                        {row.score}
                      </span>
                    </li>
                  );
                })
              )}
      </ul>
    </div>
  );
}
