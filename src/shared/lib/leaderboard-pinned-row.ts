/** Строка «Вы» в превью рейтинга: показываем, если пользователь залогинен и его нет в топ-N. */
export function isCurrentUserInLeaderboardPreview(
  entries: ReadonlyArray<{ isCurrentUser?: boolean }>,
): boolean {
  return entries.some((entry) => entry.isCurrentUser === true)
}

export function shouldShowPinnedLeaderboardRow(
  isLoggedIn: boolean,
  previewEntries: ReadonlyArray<{ isCurrentUser?: boolean }>,
): boolean {
  return isLoggedIn && !isCurrentUserInLeaderboardPreview(previewEntries)
}

/** Position вне таблицы or 0 очков — в UI показываем «—». */
export function formatPinnedLeaderboardPosition(position: number | undefined | null): string | number {
  if (position == null || position <= 0) return '—'
  return position
}
