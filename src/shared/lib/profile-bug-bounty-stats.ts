import { prisma } from '@/shared/lib/db'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'
import { isSeasonActive } from '@/shared/lib/bug-bounty/products'
import {
  getExclusiveLeaderboardTier,
  type ProfileCompetitionStatsPayload,
} from '@/shared/lib/profile-competition-stats'

const EMPTY_BB_STATS: ProfileCompetitionStatsPayload = {
  rowPrimary: [
    { value: 0, label: 'Уhourтий', description: '' },
    { value: 0, label: 'Побед', description: '' },
    { value: 0, label: 'Решений', description: '' },
    { value: 0, label: 'Общий счет', description: '' },
  ],
  rowLeaderboard: [
    { value: 0, label: 'Вход в топ 3', description: '' },
    { value: 0, label: 'Вход в топ 10', description: '' },
    { value: 0, label: 'Вход в топ 50', description: '' },
    { value: 0, label: 'Вход в топ 100', description: '' },
  ],
}

function isSeasonFinished(
  season: { startsAt: Date; endsAt: Date | null },
  now: Date,
): boolean {
  if (season.startsAt.getTime() > now.getTime()) return false
  if (isSeasonActive(season, now)) return false
  return true
}

type SeasonScoreRow = { participantId: string; displayName: string; score: number }

function rankSeasonParticipants(rows: SeasonScoreRow[]): Map<string, number> {
  const sorted = [...rows].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.displayName.localeCompare(b.displayName, 'ru')
  })
  const ranks = new Map<string, number>()
  sorted.forEach((row, index) => {
    ranks.set(row.participantId, index + 1)
  })
  return ranks
}

/** Статистика багбаунти для профиля (за всё время). */
export async function computeBugBountyProfileStats(
  userEmail: string,
): Promise<ProfileCompetitionStatsPayload> {
  const email = userEmail.trim().toLowerCase()
  if (!email) return EMPTY_BB_STATS

  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { email },
    select: { id: true },
  })
  if (!participant) return EMPTY_BB_STATS

  const now = new Date()

  const [membershipCount, reportsSent, scoredReports, memberships] = await Promise.all([
    prisma.bugBountyMembership.count({ where: { participantId: participant.id } }),
    prisma.bugBountyReport.count({ where: { participantId: participant.id } }),
    prisma.bugBountyReport.findMany({
      where: { participantId: participant.id, ...bugBountyLeaderboardScoredWhere() },
      select: { seasonId: true },
    }),
    prisma.bugBountyMembership.findMany({
      where: { participantId: participant.id },
      select: { seasonId: true },
    }),
  ])

  const totalScore = scoredReports.length
  const participantSeasonIds = new Set([
    ...memberships.map((m) => m.seasonId),
    ...scoredReports.map((r) => r.seasonId),
  ])

  if (participantSeasonIds.size === 0) {
    return {
      rowPrimary: [
        { value: membershipCount, label: 'Уhourтий', description: '' },
        { value: 0, label: 'Побед', description: '' },
        { value: reportsSent, label: 'Решений', description: '' },
        { value: totalScore, label: 'Общий счет', description: '' },
      ],
      rowLeaderboard: EMPTY_BB_STATS.rowLeaderboard,
    }
  }

  const seasons = await prisma.bugBountySeason.findMany({
    where: { id: { in: [...participantSeasonIds] } },
    select: { id: true, startsAt: true, endsAt: true },
  })

  const finishedSeasonIds = seasons
    .filter((s) => isSeasonFinished(s, now))
    .map((s) => s.id)

  let wins = 0
  let top3 = 0
  let top10 = 0
  let top50 = 0
  let top100 = 0

  if (finishedSeasonIds.length > 0) {
    const seasonReports = await prisma.bugBountyReport.findMany({
      where: {
        seasonId: { in: finishedSeasonIds },
        ...bugBountyLeaderboardScoredWhere(),
      },
      select: {
        seasonId: true,
        participantId: true,
        participant: { select: { displayName: true } },
      },
    })

    const bySeason = new Map<string, Map<string, SeasonScoreRow>>()
    for (const report of seasonReports) {
      let seasonMap = bySeason.get(report.seasonId)
      if (!seasonMap) {
        seasonMap = new Map()
        bySeason.set(report.seasonId, seasonMap)
      }
      const existing = seasonMap.get(report.participantId)
      if (existing) {
        existing.score += 1
      } else {
        seasonMap.set(report.participantId, {
          participantId: report.participantId,
          displayName: report.participant.displayName ?? '',
          score: 1,
        })
      }
    }

    for (const seasonId of finishedSeasonIds) {
      if (!participantSeasonIds.has(seasonId)) continue
      const seasonMap = bySeason.get(seasonId)
      if (!seasonMap) continue
      const ranks = rankSeasonParticipants([...seasonMap.values()])
      const position = ranks.get(participant.id)
      if (!position) continue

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
  }

  return {
    rowPrimary: [
      { value: membershipCount, label: 'Уhourтий', description: '' },
      { value: wins, label: 'Побед', description: '' },
      { value: reportsSent, label: 'Решений', description: '' },
      { value: totalScore, label: 'Общий счет', description: '' },
    ],
    rowLeaderboard: [
      { value: top3, label: 'Вход в топ 3', description: '' },
      { value: top10, label: 'Вход в топ 10', description: '' },
      { value: top50, label: 'Вход в топ 50', description: '' },
      { value: top100, label: 'Вход в топ 100', description: '' },
    ],
  }
}

export async function computeBugBountyProfileStatsBatch(
  emails: string[],
): Promise<Map<string, ProfileCompetitionStatsPayload>> {
  const normalized = [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))]
  const result = new Map<string, ProfileCompetitionStatsPayload>()
  if (normalized.length === 0) return result

  await Promise.all(
    normalized.map(async (email) => {
      result.set(email, await computeBugBountyProfileStats(email))
    }),
  )
  return result
}
