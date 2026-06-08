/** Макс. длина никнейма в мобильных таблицах рейтинга (символы до «…»). */
export const MOBILE_RATING_NICKNAME_MAX = 10

/** Обрезка отображаемого ника в мобильном рейтинге. */
export function truncateMobileRatingNickname(name: string): string {
  const trimmed = name.trim()
  const chars = [...trimmed]
  if (chars.length <= MOBILE_RATING_NICKNAME_MAX) return trimmed
  return `${chars.slice(0, MOBILE_RATING_NICKNAME_MAX).join('')}…`
}
