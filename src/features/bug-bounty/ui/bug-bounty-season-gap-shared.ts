import type { PublicSeasonOption } from './bug-bounty-rating-season-shared';

/** Ближайший season, который ещё не начался. */
export function pickUpcomingSeason(
  seasons: PublicSeasonOption[],
  nowMs: number = Date.now(),
): PublicSeasonOption | null {
  const upcoming = seasons
    .filter((s) => {
      const start = new Date(s.startsAt).getTime();
      return !Number.isNaN(start) && start > nowMs;
    })
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return upcoming[0] ?? null;
}
