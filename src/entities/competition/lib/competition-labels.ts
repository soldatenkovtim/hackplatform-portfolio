/** «Осталось N дней.» — hero избранной карточки, страница чемпионата. */
export function formatDaysLeftLabel(endDate: string): string {
  const end = new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59`)
  const now = new Date()
  const days = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (days < 0) return 'Соревнование завершено.'
  if (days === 0) return 'Остался последний день.'
  if (days === 1) return 'Остался 1 день.'
  if (days >= 2 && days <= 4) return `Осталось ${days} дня.`
  return `Осталось ${days} дней.`
}

export function formatPrizeLabel(prize?: string): string | null {
  if (!prize) return null
  const trimmed = prize.trim()
  if (/^приз:/i.test(trimmed)) return trimmed
  return `Приз: ${trimmed}`
}
