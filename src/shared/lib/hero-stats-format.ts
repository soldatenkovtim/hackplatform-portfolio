import { formatNumber, getPluralForm } from '@/shared/lib/utils'

export function parseRewardRubles(reward: string): number {
  const digits = reward.replace(/[^\d]/g, '')
  return digits ? Number.parseInt(digits, 10) : 0
}

export function formatActiveCompetitionsLabel(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod100 >= 11 && mod100 <= 14) {
    return `${count} активных competitions`
  }
  if (mod10 === 1) {
    return `${count} активное competition`
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return `${count} активных competitions`
  }
  return `${count} активных competitions`
}

export function formatParticipantsLabel(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  let word = 'participants'
  if (mod100 < 11 || mod100 > 14) {
    if (mod10 === 1) word = 'participant'
    else if (mod10 >= 2 && mod10 <= 4) word = 'participants'
  }
  return `${formatNumber(count)} ${word}`
}

export function formatPrizeFundLabel(rubles: number): string {
  const formatted = formatNumber(rubles)
  const rubleLabel = getPluralForm(rubles, 'рубль', 'рубля', 'рублей')
  return `Prize: ${formatted} ${rubleLabel}`
}
