import type { Competition } from '@/entities/competition/types'
import { parseCompetitionDate } from '@/entities/competition/lib/competition-dates'
import { prisma } from '@/shared/lib/db'
import {
  buildCompetitionLeaderboard,
  getCompetitionIdsForUser,
  loadCompetitions,
  loadUserProgress,
  normalizeCompetitionUserKey,
  type UserCompetitionProgress,
} from '@/shared/lib/competition-storage'

export type ProfileStatRow = {
  value: number
  label: string
  description: string
}

export type ProfileCompetitionStatsPayload = {
  rowPrimary: ProfileStatRow[]
  rowLeaderboard: ProfileStatRow[]
}

function mergeUserProgress(
  allProgress: Record<string, Record<string, UserCompetitionProgress>>,
  email: string,
): Record<string, UserCompetitionProgress> {
  const merged: Record<string, UserCompetitionProgress> = { ...(allProgress[email] ?? {}) }
  for (const [key, perCompetition] of Object.entries(allProgress)) {
    if (key !== email && normalizeCompetitionUserKey(key) === email) {
      Object.assign(merged, perCompetition)
    }
  }
  return merged
}

/** Email participant для JSON-storage competitions (ключ — lowercase). */
export async function resolveProfileCompetitionUserEmail(
  targetUserId: string | null | undefined,
  sessionEmail: string | null | undefined,
): Promise<string | null> {
  if (!targetUserId) {
    const fromSession = sessionEmail?.trim()
    return fromSession ? normalizeCompetitionUserKey(fromSession) : null
  }

  const trimmed = targetUserId.trim()
  if (trimmed.includes('@')) {
    return normalizeCompetitionUserKey(trimmed)
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: trimmed },
      select: { email: true },
    })
    return user?.email ? normalizeCompetitionUserKey(user.email) : null
  } catch {
    return null
  }
}

/** Соревнование завершено — можно учитывать итоговое место в рейтинге. */
function isCompetitionFinished(competition: Competition | undefined): boolean {
  if (!competition) return false
  if (competition.status === 'closed' || competition.status === 'reviewing') {
    return true
  }
  const end = parseCompetitionDate(competition.endDate)
  return !Number.isNaN(end.getTime()) && end < new Date()
}

/**
 * Взаимоисключающий кластер по финальному месту.
 * 1-е место → только «Побед» (не топ-3/10/50/100).
 * 2–3 → топ-3; 4–10 → топ-10; 11–50 → топ-50; 51–100 → топ-100.
 */
export type LeaderboardTierCluster = 'top3' | 'top10' | 'top50' | 'top100'

export function getExclusiveLeaderboardTier(
  position: number,
): LeaderboardTierCluster | null {
  if (position <= 1) return null
  if (position <= 3) return 'top3'
  if (position <= 10) return 'top10'
  if (position <= 50) return 'top50'
  if (position <= 100) return 'top100'
  return null
}

function computeCompetitionStatsFromCache(
  email: string,
  competitions: Competition[],
  userProgress: Record<string, UserCompetitionProgress>,
): ProfileCompetitionStatsPayload {
  let participations = 0
  let wins = 0
  let solutions = 0
  let totalScore = 0
  let top3 = 0
  let top10 = 0
  let top50 = 0
  let top100 = 0

  for (const competitionId of Object.keys(userProgress)) {
    const competition = competitions.find((c) => c.id === competitionId)
    const progress = userProgress[competitionId]

    participations += 1
    const score = typeof progress?.score === 'number' ? progress.score : 0
    totalScore += score

    const submissionCount = progress?.submissionsCount ?? 0
    if (submissionCount > 0 || score !== 0) {
      solutions += 1
    }

    if (!isCompetitionFinished(competition)) continue

    const leaderboard = buildCompetitionLeaderboard(competitionId)
    const entry = leaderboard.find(
      (row) => normalizeCompetitionUserKey(row.userId) === email,
    )
    if (!entry) continue

    const position = entry.position
    if (position === 1) {
      wins += 1
      continue
    }

    const tier = getExclusiveLeaderboardTier(position)
    if (tier === 'top3') top3 += 1
    else if (tier === 'top10') top10 += 1
    else if (tier === 'top50') top50 += 1
    else if (tier === 'top100') top100 += 1
  }

  return {
    rowPrimary: [
      {
        value: participations,
        label: 'Уhourтий',
        description:
          'Столько раз вы participated в competitions от наших партнеров',
      },
      {
        value: wins,
        label: 'Побед',
        description: 'Первые места в итоговом рейтинге завершённых competitions',
      },
      {
        value: solutions,
        label: 'Решений',
        description:
          'Столько решений вы отправor в качестве финальной работы',
      },
      {
        value: totalScore,
        label: 'Общий счет',
        description: 'Суммарный счёт по competitionsм',
      },
    ],
    rowLeaderboard: [
      {
        value: top3,
        label: 'Вход в топ 3',
        description:
          'Места 2–3 в итоговом рейтинге завершённых competitions (без 1-го места)',
      },
      {
        value: top10,
        label: 'Вход в топ 10',
        description: 'Места 4–10 в итоговом рейтинге завершённых competitions',
      },
      {
        value: top50,
        label: 'Вход в топ 50',
        description: 'Места 11–50 в итоговом рейтинге завершённых competitions',
      },
      {
        value: top100,
        label: 'Вход в топ 100',
        description: 'Места 51–100 в итоговом рейтинге завершённых competitions',
      },
    ],
  }
}

export function computeProfileCompetitionStats(
  userEmail: string,
): ProfileCompetitionStatsPayload {
  const email = normalizeCompetitionUserKey(userEmail)
  const competitionIds = getCompetitionIdsForUser(email)
  const competitions = loadCompetitions()
  const allProgress = loadUserProgress()
  const userProgress = mergeUserProgress(allProgress, email)

  const progressForUser: Record<string, UserCompetitionProgress> = {}
  for (const competitionId of competitionIds) {
    if (userProgress[competitionId]) {
      progressForUser[competitionId] = userProgress[competitionId]
    }
  }

  return computeCompetitionStatsFromCache(email, competitions, progressForUser)
}

export function computeProfileCompetitionStatsBatch(
  emails: string[],
): Map<string, ProfileCompetitionStatsPayload> {
  const competitions = loadCompetitions()
  const allProgress = loadUserProgress()
  const result = new Map<string, ProfileCompetitionStatsPayload>()

  for (const rawEmail of emails) {
    const email = normalizeCompetitionUserKey(rawEmail)
    const competitionIds = getCompetitionIdsForUser(email)
    const userProgress = mergeUserProgress(allProgress, email)
    const progressForUser: Record<string, UserCompetitionProgress> = {}
    for (const competitionId of competitionIds) {
      if (userProgress[competitionId]) {
        progressForUser[competitionId] = userProgress[competitionId]
      }
    }
    result.set(email, computeCompetitionStatsFromCache(email, competitions, progressForUser))
  }

  return result
}
