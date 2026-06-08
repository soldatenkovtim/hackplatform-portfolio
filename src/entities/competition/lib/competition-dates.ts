/** ISO без Z/offset трактуем как UTC (как в админке после toISOString). */
function parseIsoDateTime(value: string, endOfDay = false): Date {
  if (!value) return new Date(NaN)
  if (value.includes('T')) {
    const hasTz = value.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(value)
    return new Date(hasTz ? value : `${value}Z`)
  }
  return new Date(endOfDay ? `${value}T23:59:59Z` : `${value}T00:00:00Z`)
}

/** Парсит дату окончания соревнования. */
export function parseCompetitionDate(value: string): Date {
  return parseIsoDateTime(value, true)
}

export function parseCompetitionStartDate(value: string): Date {
  return parseIsoDateTime(value, false)
}

export function getDaysRemaining(endDate: string): string {
  const end = parseCompetitionDate(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))

  if (days < 0) return 'Завершено'
  if (days === 0) return 'Последний день'
  if (days === 1) return '1 день осталось'
  if (days < 5) return `${days} дня осталось`
  return `${days} дней осталось`
}

export function isCompetitionVisible(competition: {
  startDate: string
  endDate: string
  status: string
}): boolean {
  return getCompetitionVisibilityIssue(competition) === null
}

/** Почему соревнование не попадает в публичные блоки (null = видно). */
export function getCompetitionVisibilityIssue(competition: {
  startDate: string
  endDate: string
  status: string
}): string | null {
  if (competition.status === 'draft') return 'Черновик — не показывается на сайте'
  if (competition.status === 'preview') {
    return 'Режим предпросмотра — нажмите «Опубликовать» в админке'
  }
  if (competition.status === 'closed') return 'Статус «Закрыто»'

  const now = new Date()
  const end = parseCompetitionDate(competition.endDate)
  const start = parseCompetitionStartDate(competition.startDate)
  if (Number.isNaN(end.getTime())) return 'Некорректная дата окончания'
  if (Number.isNaN(start.getTime())) return 'Некорректная дата начала'
  if (end <= now) return 'Дата окончания уже прошла'
  if (start > now) {
    return `Старт ещё не наступил (${start.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })})`
  }
  return null
}

export function isFeaturedCompetition(competition: { category?: string }): boolean {
  return competition.category === 'featured'
}

export function isHomepageCompetition(competition: { showOnHomepage?: boolean }): boolean {
  return Boolean(competition.showOnHomepage)
}

/** Для блока «Избранные соревнования». */
export function filterFeaturedCompetitions<T extends { category?: string; startDate: string; endDate: string; status: string }>(
  competitions: T[],
): T[] {
  return competitions.filter((c) => isFeaturedCompetition(c) && isCompetitionVisible(c))
}

/** Для главной страницы (блок с карточкой соревнования). */
export function filterHomepageCompetitions<
  T extends { showOnHomepage?: boolean; startDate: string; endDate: string; status: string },
>(competitions: T[]): T[] {
  return competitions.filter((c) => isHomepageCompetition(c) && isCompetitionVisible(c))
}

/** Для блока «Активные соревнования» — все видимые открытые, включая избранные. */
export function filterActiveCompetitions<T extends { category?: string; startDate: string; endDate: string; status: string }>(
  competitions: T[],
): T[] {
  return competitions.filter(
    (c) =>
      isCompetitionVisible(c) &&
      c.status !== 'draft' &&
      c.status !== 'preview' &&
      c.status !== 'closed',
  )
}

/** datetime-local → ISO для хранения. */
export function toStorageDateTime(localValue: string, endOfDay = false): string {
  if (!localValue) return ''
  if (localValue.includes('T')) {
    const d = new Date(localValue)
    return Number.isNaN(d.getTime()) ? localValue : d.toISOString()
  }
  return endOfDay ? `${localValue}T23:59:59` : `${localValue}T00:00:00`
}

/** ISO / YYYY-MM-DD → значение для input[type=datetime-local]. */
export function toDatetimeLocalInput(value: string): string {
  if (!value) return ''
  if (value.includes('T')) {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return value.slice(0, 16)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  return `${value}T00:00`
}
