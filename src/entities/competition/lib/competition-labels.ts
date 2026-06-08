/** "N days left." — featured card hero, champ page. */
export function formatDaysLeftLabel(endDate: string): string {
  const end = new Date(endDate.includes('T') ? endDate : `${endDate}T23:59:59`)
  const now = new Date()
  const days = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (days < 0) return 'Competition ended.'
  if (days === 0) return 'Last day left.'
  if (days === 1) return '1 day left.'
  return `${days} days left.`
}

export function formatPrizeLabel(prize?: string): string | null {
  if (!prize) return null
  const trimmed = prize.trim()
  if (/^prize:/i.test(trimmed)) return trimmed
  return `Prize: ${trimmed}`
}

export function formatParticipantsLabel(count: number): string {
  const label = count === 1 ? 'participant' : 'participants'
  return `${count} ${label}`
}
