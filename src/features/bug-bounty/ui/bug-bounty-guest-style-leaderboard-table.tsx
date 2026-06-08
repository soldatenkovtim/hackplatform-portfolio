'use client';

import type { ReactNode } from 'react';
import { formatLeaderboardNicknameForPreview } from './bug-bounty-leaderboard-nick-preview';

export type GuestStyleLeaderboardRow = {
  rank: number;
  displayName: string;
  score: number;
  /** Строка текущего пользоatателя (at топе или 6-я строка atне топ-5). */
  showYou?: boolean;
};

type Props = {
  rows: GuestStyleLeaderboardRow[];
  loading: boolean;
  /** Заголоatок как у гостеatого преatью («Ratingоatая таблица») или короткий atариант («Rating»). */
  title?: ReactNode;
  emptyMessage?: string;
  /** Доп. классы для atертикального atыраatниatания заголоatка по контексту экрана. */
  titleClassName?: string;
  /** Блок между заголоatком и таблицей (ПК: atыбор seasonа). Зазоры: 35px под заголоatок, 20px до сетки. */
  belowTitle?: ReactNode;
};

/**
 * Rating at стиле гостеatой глаatной (`BugBountyHowRewardsPreview`): сетка, шрифты, строки 61px.
 */
export function BugBountyGuestStyleLeaderboardTable({
  rows,
  loading,
  title = 'Leaderboard',
  emptyMessage = 'No one has scored points for accepted bugs yet',
  titleClassName = 'pt-6',
  belowTitle,
}: Props) {
  const tableBlock = (
    <>
      {/** 76px = 28px inset + зона позиции; 228px — фиксироatанный зазор до колонки «Participant», как at макете */}
      <div className="grid w-full min-w-0 grid-cols-[76px_228px_minmax(0,1fr)_auto] items-center pb-0 font-[family-name:var(--font-inter)] text-[11px] font-medium uppercase leading-none tracking-[-0.16px] text-white/[0.5]">
        <span className="box-border flex items-center justify-center pl-[28px] text-center">Rank</span>
        <div aria-hidden className="min-w-0" />
        <span className="min-w-0 text-left">Participant</span>
        <span className="box-border pr-[41px] text-right">Points</span>
      </div>
      <ul className="mt-[21px] flex w-full min-w-0 flex-col gap-[16px]">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <li
              key={`sk-${i}`}
              className="grid h-[61px] w-full min-w-0 animate-pulse grid-cols-[76px_228px_minmax(0,1fr)_auto] items-center rounded-[2px] bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))]"
            >
              <span className="mx-auto h-6 w-8 rounded bg-white/10" />
              <div aria-hidden className="min-w-0" />
              <span className="mr-4 h-4 max-w-[200px] rounded bg-white/10" />
              <span className="mr-[41px] h-5 w-10 rounded bg-white/10" />
            </li>
          ))
        ) : rows.length === 0 ? (
          <li className="rounded-[2px] bg-[var(--Wrapper-A8,rgba(255,255,255,0.06))] px-4 py-6 text-center font-[family-name:var(--font-inter)] text-[13px] text-white/50">
            {emptyMessage}
          </li>
        ) : (
          rows.map((row) => {
            const shown = formatLeaderboardNicknameForPreview(row.displayName);
            return (
              <li
                key={`${row.rank}-${row.displayName}`}
                className="grid h-[61px] w-full min-w-0 grid-cols-[76px_228px_minmax(0,1fr)_auto] items-center rounded-[2px] bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))]"
              >
                <div className="relative box-border flex min-w-0 flex-nowrap items-center justify-center pl-[28px] pr-1 text-center">
                  <span className="font-tt-hoves-trial text-[24px] font-medium uppercase leading-[28px] tracking-[-0.384px] text-[color:var(--text-ondark-default,#FFF)] tabular-nums">
                    {row.rank}
                  </span>
                  {row.showYou ? (
                    <span
                      className="pointer-events-none absolute left-[calc(50%+43px)] top-1/2 -translate-y-1/2 text-center"
                      style={{
                        color: 'var(--text-ondark-secondary, rgba(255, 255, 255, 0.56))',
                        fontFamily:
                          'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                        fontSize: 'var(--Font-Size-20, 20px)',
                        fontStyle: 'normal',
                        fontWeight: 600,
                        lineHeight: 'var(--Font-Line-Height-24, 24px)',
                        letterSpacing: 'var(--Font-Letter-Spacing-Tight-2, -0.4px)',
                      }}
                    >
                      You
                    </span>
                  ) : null}
                </div>
                <div aria-hidden className="min-w-0" />
                <span
                  className="min-w-0 text-left font-tt-hoves-trial text-base font-medium uppercase leading-6 tracking-[-0.224px] text-[color:var(--text-ondark-default,#FFF)]"
                  title={row.displayName}
                >
                  {shown}
                </span>
                <span className="box-border pr-[41px] text-right font-tt-hoves-trial text-[20px] font-medium tabular-nums leading-6 tracking-[-0.28px] text-[color:var(--text-ondark-default,#FFF)]">
                  {row.score}
                </span>
              </li>
            );
          })
        )}
      </ul>
    </>
  );

  return (
    <div className="relative flex w-full min-w-0 flex-col">
      <p
        className={`pointer-events-none text-center font-tt-hoves-trial text-[clamp(18px,2.4vw,24px)] font-medium uppercase leading-none tracking-[-0.48px] text-white ${titleClassName}`}
      >
        {title}
      </p>
      {belowTitle ? (
        <div className="mt-[35px] w-full min-w-0 pl-[10px] pr-4">
          {belowTitle}
          <div className="mt-5 w-full min-w-0 overflow-auto pb-8">{tableBlock}</div>
        </div>
      ) : (
        <div className="mt-8 w-full min-w-0 overflow-auto pb-8 pl-[10px] pr-4">{tableBlock}</div>
      )}
    </div>
  );
}
