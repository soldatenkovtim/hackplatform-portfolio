import {
  computeProfileCompetitionStats,
  computeProfileCompetitionStatsBatch,
  type ProfileCompetitionStatsPayload,
  type ProfileStatRow,
} from '@/shared/lib/profile-competition-stats'
import {
  computeBugBountyProfileStats,
  computeBugBountyProfileStatsBatch,
} from '@/shared/lib/profile-bug-bounty-stats'
import { normalizeCompetitionUserKey } from '@/shared/lib/competition-storage'

const PRIMARY_DESCRIPTIONS: Record<string, string> = {
  Уhourтий:
    'Уhourтия в competitionsх партнёров и сезонах программ багбаунти',
  Побед:
    'Первые места в итоговом рейтинге завершённых competitions и сезонов багбаунти',
  Решений:
    'Финальные работы в competitionsх и отправленные отчёты в багбаунти',
  'Общий счет':
    'Суммарный счёт по competitionsм и принятым отчётам багбаунти',
}

const LEADERBOARD_DESCRIPTIONS: Record<string, string> = {
  'Вход в топ 3':
    'Места 2–3 в итоговом рейтинге завершённых competitions и сезонов (без 1-го места)',
  'Вход в топ 10': 'Места 4–10 в итоговом рейтинге завершённых competitions и сезонов',
  'Вход в топ 50': 'Места 11–50 в итоговом рейтинге завершённых competitions и сезонов',
  'Вход в топ 100': 'Места 51–100 в итоговом рейтинге завершённых competitions и сезонов',
}

function mergeRows(
  competition: ProfileStatRow[],
  bugBounty: ProfileStatRow[],
  descriptions: Record<string, string>,
): ProfileStatRow[] {
  return competition.map((row, index) => ({
    label: row.label,
    value: row.value + (bugBounty[index]?.value ?? 0),
    description: descriptions[row.label] ?? row.description,
  }))
}

function mergeStatsPayload(
  competition: ProfileCompetitionStatsPayload,
  bugBounty: ProfileCompetitionStatsPayload,
): ProfileCompetitionStatsPayload {
  return {
    rowPrimary: mergeRows(competition.rowPrimary, bugBounty.rowPrimary, PRIMARY_DESCRIPTIONS),
    rowLeaderboard: mergeRows(
      competition.rowLeaderboard,
      bugBounty.rowLeaderboard,
      LEADERBOARD_DESCRIPTIONS,
    ),
  }
}

/** Полная статистика профиля: competitions + багбаунти, за всё время. */
export async function computeUnifiedProfileStats(
  userEmail: string,
): Promise<ProfileCompetitionStatsPayload> {
  const email = normalizeCompetitionUserKey(userEmail)
  const [competition, bugBounty] = await Promise.all([
    Promise.resolve(computeProfileCompetitionStats(email)),
    computeBugBountyProfileStats(email),
  ])
  return mergeStatsPayload(competition, bugBounty)
}

export async function computeUnifiedProfileStatsBatch(
  emails: string[],
): Promise<Map<string, ProfileCompetitionStatsPayload>> {
  const normalized = [...new Set(emails.map((e) => normalizeCompetitionUserKey(e)).filter(Boolean))]
  const result = new Map<string, ProfileCompetitionStatsPayload>()
  if (normalized.length === 0) return result

  const [competitionMap, bugBountyMap] = await Promise.all([
    Promise.resolve(computeProfileCompetitionStatsBatch(normalized)),
    computeBugBountyProfileStatsBatch(normalized),
  ])

  for (const email of normalized) {
    const competition = competitionMap.get(email) ?? computeProfileCompetitionStats(email)
    const bugBounty =
      bugBountyMap.get(email) ??
      (await computeBugBountyProfileStats(email))
    result.set(email, mergeStatsPayload(competition, bugBounty))
  }

  return result
}

export type { ProfileCompetitionStatsPayload, ProfileStatRow }
