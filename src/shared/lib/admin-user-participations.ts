import type { Competition } from '@/entities/competition/types'
import { parseCompetitionDate } from '@/entities/competition/lib/competition-dates'
import { prisma } from '@/shared/lib/db'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'
import { isSeasonActive } from '@/shared/lib/bug-bounty/products'
import {
  buildCompetitionLeaderboard,
  getCompetitionIdsForUser,
  loadCompetitions,
  loadUserProgress,
  normalizeCompetitionUserKey,
  type UserCompetitionProgress,
  type UserCompetitionScoreHistoryItem,
} from '@/shared/lib/competition-storage'
import { computeUnifiedProfileStatsBatch } from '@/shared/lib/profile-stats'

export type ParticipationPhase = 'upcoming' | 'active' | 'finished'

export type AdminCompetitionParticipation = {
  kind: 'competition'
  id: string
  title: string
  phase: ParticipationPhase
  status: string
  progressStatus?: string
  score: number
  scoringMode: 'score' | 'profit_loss'
  submissionsCount: number
  appliedAt?: string
  scoreHistory: UserCompetitionScoreHistoryItem[]
  /** Итоговое or текущее место в рейтинге */
  position: number | null
  rankLabel: string
}

export type AdminBugBountyParticipation = {
  kind: 'bug_bounty'
  productSlug: string
  productName: string
  seasonId: string
  seasonName: string
  phase: ParticipationPhase
  joinedAt?: string
  reportsSent: number
  reportsAccepted: number
  leaderboardScore: number
  position: number | null
  rankLabel: string
}

export type AdminUserActivityStats = {
  participations: number
  wins: number
  solutions: number
  totalScore: number
  top3: number
  top10: number
  top50: number
  top100: number
}

export type AdminUserParticipationsDetail = {
  competitions: AdminCompetitionParticipation[]
  bugBounty: AdminBugBountyParticipation[]
  activityStats: AdminUserActivityStats
}

const PHASE_LABEL: Record<ParticipationPhase, string> = {
  upcoming: 'Coming soon',
  active: 'Активно',
  finished: 'Completed',
}

export function participationPhaseLabel(phase: ParticipationPhase): string {
  return PHASE_LABEL[phase]
}

export function formatParticipationRankLabel(
  position: number | null,
  phase: ParticipationPhase,
): string {
  if (position == null) {
    return phase === 'finished' ? 'Без места в рейтинге' : 'В рейтинге пока нет'
  }
  if (position === 1) return '1 место'
  if (position <= 3) return `топ-3 (${position} место)`
  if (position <= 10) return `топ-10 (${position} место)`
  if (position <= 50) return `топ-50 (${position} место)`
  if (position <= 100) return `топ-100 (${position} место)`
  return `${position} место`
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

function isCompetitionFinished(competition: Competition | undefined): boolean {
  if (!competition) return false
  if (competition.status === 'closed' || competition.status === 'reviewing') {
    return true
  }
  const end = parseCompetitionDate(competition.endDate)
  return !Number.isNaN(end.getTime()) && end < new Date()
}

function getCompetitionPhase(competition: Competition | undefined): ParticipationPhase {
  if (!competition) return 'active'
  if (isCompetitionFinished(competition)) return 'finished'
  if (competition.status === 'upcoming' || competition.status === 'draft') return 'upcoming'
  const start = parseCompetitionDate(competition.startDate)
  if (!Number.isNaN(start.getTime()) && start > new Date()) return 'upcoming'
  return 'active'
}

function isSeasonFinished(
  season: { startsAt: Date; endsAt: Date | null },
  now: Date,
): boolean {
  if (season.startsAt.getTime() > now.getTime()) return false
  if (isSeasonActive(season, now)) return false
  return true
}

function getSeasonPhase(
  season: { startsAt: Date; endsAt: Date | null },
  now: Date,
): ParticipationPhase {
  if (season.startsAt.getTime() > now.getTime()) return 'upcoming'
  if (isSeasonFinished(season, now)) return 'finished'
  return 'active'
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

function buildCompetitionParticipations(
  email: string,
  competitions: Competition[],
  userProgress: Record<string, UserCompetitionProgress>,
): AdminCompetitionParticipation[] {
  const items: AdminCompetitionParticipation[] = []

  for (const [competitionId, progress] of Object.entries(userProgress)) {
    const competition = competitions.find((c) => c.id === competitionId)
    const phase = getCompetitionPhase(competition)
    const score = typeof progress?.score === 'number' ? progress.score : 0
    const submissionsCount = progress?.submissionsCount ?? 0

    let position: number | null = null
    const leaderboard = buildCompetitionLeaderboard(competitionId)
    const entry = leaderboard.find(
      (row) => normalizeCompetitionUserKey(row.userId) === email,
    )
    if (entry) {
      position = entry.position
    }

    items.push({
      kind: 'competition',
      id: competitionId,
      title: competition?.title ?? competitionId,
      phase,
      status: competition?.status ?? 'unknown',
      progressStatus: progress?.status,
      score,
      scoringMode: competition?.scoringMode === 'profit_loss' ? 'profit_loss' : 'score',
      submissionsCount,
      appliedAt: progress?.appliedAt,
      scoreHistory: Array.isArray(progress?.scoreHistory) ? progress.scoreHistory : [],
      position,
      rankLabel: formatParticipationRankLabel(position, phase),
    })
  }

  return items.sort((a, b) => {
    const phaseOrder = { active: 0, upcoming: 1, finished: 2 }
    const d = phaseOrder[a.phase] - phaseOrder[b.phase]
    if (d !== 0) return d
    return a.title.localeCompare(b.title, 'ru')
  })
}

function computeCompetitionParticipationsBatch(
  emails: string[],
): Map<string, AdminCompetitionParticipation[]> {
  const competitions = loadCompetitions()
  const allProgress = loadUserProgress()
  const result = new Map<string, AdminCompetitionParticipation[]>()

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
    result.set(email, buildCompetitionParticipations(email, competitions, progressForUser))
  }

  return result
}

async function computeBugBountyParticipationsBatch(
  emails: string[],
): Promise<Map<string, AdminBugBountyParticipation[]>> {
  const normalized = [...new Set(emails.map((e) => normalizeCompetitionUserKey(e)).filter(Boolean))]
  const result = new Map<string, AdminBugBountyParticipation[]>()
  for (const email of normalized) {
    result.set(email, [])
  }
  if (normalized.length === 0) return result

  const participants = await prisma.bugBountyParticipant.findMany({
    where: { email: { in: normalized } },
    select: { id: true, email: true },
  })
  if (participants.length === 0) return result

  const participantIdByEmail = new Map(
    participants.map((p) => [p.email, p.id] as const),
  )
  const participantIds = participants.map((p) => p.id)
  const now = new Date()

  const memberships = await prisma.bugBountyMembership.findMany({
    where: { participantId: { in: participantIds } },
    select: {
      participantId: true,
      joinedAt: true,
      season: {
        select: {
          id: true,
          name: true,
          slug: true,
          startsAt: true,
          endsAt: true,
          product: { select: { slug: true, name: true } },
        },
      },
    },
  })

  const allReports = await prisma.bugBountyReport.findMany({
    where: { participantId: { in: participantIds } },
    select: { participantId: true, seasonId: true, status: true },
  })

  const reportsByParticipantSeason = new Map<string, { sent: number; accepted: number }>()
  const scoredCountByParticipantSeason = new Map<string, number>()
  const participantSeasonIds = new Map<string, Set<string>>()

  const ensureSeasonSet = (participantId: string) => {
    let set = participantSeasonIds.get(participantId)
    if (!set) {
      set = new Set()
      participantSeasonIds.set(participantId, set)
    }
    return set
  }

  for (const p of participants) {
    ensureSeasonSet(p.id)
  }

  for (const m of memberships) {
    ensureSeasonSet(m.participantId).add(m.season.id)
  }

  const scoredWhere = bugBountyLeaderboardScoredWhere()
  const isScoredStatus = (status: string, awaiting?: string | null) => {
    if (status === 'QA_ACCEPTED' || status === 'ACCEPTED') return true
    if (status === 'AWAITING_RESPONSE' && awaiting === 'QA_ACCEPTED') return true
    return false
  }

  for (const report of allReports) {
    const key = `${report.participantId}:${report.seasonId}`
    ensureSeasonSet(report.participantId).add(report.seasonId)

    const bucket = reportsByParticipantSeason.get(key) ?? { sent: 0, accepted: 0 }
    bucket.sent += 1
    if (isScoredStatus(report.status)) {
      bucket.accepted += 1
      scoredCountByParticipantSeason.set(
        key,
        (scoredCountByParticipantSeason.get(key) ?? 0) + 1,
      )
    }
    reportsByParticipantSeason.set(key, bucket)
  }

  const allSeasonIds = new Set<string>()
  for (const set of participantSeasonIds.values()) {
    for (const id of set) allSeasonIds.add(id)
  }

  const seasons =
    allSeasonIds.size > 0
      ? await prisma.bugBountySeason.findMany({
          where: { id: { in: [...allSeasonIds] } },
          select: {
            id: true,
            name: true,
            slug: true,
            startsAt: true,
            endsAt: true,
            product: { select: { slug: true, name: true } },
          },
        })
      : []

  const seasonById = new Map(seasons.map((s) => [s.id, s]))
  const finishedSeasonIds = seasons.filter((s) => isSeasonFinished(s, now)).map((s) => s.id)

  const seasonRanksBySeasonId = new Map<string, Map<string, number>>()
  if (finishedSeasonIds.length > 0) {
    const seasonReports = await prisma.bugBountyReport.findMany({
      where: {
        seasonId: { in: finishedSeasonIds },
        ...scoredWhere,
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

    for (const [seasonId, seasonMap] of bySeason) {
      seasonRanksBySeasonId.set(seasonId, rankSeasonParticipants([...seasonMap.values()]))
    }
  }

  const activeSeasonReports =
    seasons.filter((s) => getSeasonPhase(s, now) === 'active').length > 0
      ? await prisma.bugBountyReport.findMany({
          where: {
            seasonId: {
              in: seasons.filter((s) => getSeasonPhase(s, now) === 'active').map((s) => s.id),
            },
            ...scoredWhere,
          },
          select: {
            seasonId: true,
            participantId: true,
            participant: { select: { displayName: true } },
          },
        })
      : []

  const activeRanksBySeasonId = new Map<string, Map<string, number>>()
  const activeBySeason = new Map<string, Map<string, SeasonScoreRow>>()
  for (const report of activeSeasonReports) {
    let seasonMap = activeBySeason.get(report.seasonId)
    if (!seasonMap) {
      seasonMap = new Map()
      activeBySeason.set(report.seasonId, seasonMap)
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
  for (const [seasonId, seasonMap] of activeBySeason) {
    activeRanksBySeasonId.set(seasonId, rankSeasonParticipants([...seasonMap.values()]))
  }

  const membershipByKey = new Map<string, (typeof memberships)[number]>(
    memberships.map((m) => [`${m.participantId}:${m.season.id}`, m]),
  )

  for (const participant of participants) {
    const seasonIds = participantSeasonIds.get(participant.id)
    if (!seasonIds || seasonIds.size === 0) continue

    const items: AdminBugBountyParticipation[] = []

    for (const seasonId of seasonIds) {
      const season = seasonById.get(seasonId)
      if (!season) continue

      const key = `${participant.id}:${seasonId}`
      const reportStats = reportsByParticipantSeason.get(key) ?? { sent: 0, accepted: 0 }
      const leaderboardScore = scoredCountByParticipantSeason.get(key) ?? 0
      const membership = membershipByKey.get(key)
      const phase = getSeasonPhase(season, now)

      let position: number | null = null
      if (phase === 'finished') {
        position = seasonRanksBySeasonId.get(seasonId)?.get(participant.id) ?? null
      } else if (phase === 'active') {
        position = activeRanksBySeasonId.get(seasonId)?.get(participant.id) ?? null
      }

      items.push({
        kind: 'bug_bounty',
        productSlug: season.product.slug,
        productName: season.product.name,
        seasonId: season.id,
        seasonName: season.name,
        phase,
        joinedAt: membership?.joinedAt.toISOString(),
        reportsSent: reportStats.sent,
        reportsAccepted: reportStats.accepted,
        leaderboardScore,
        position,
        rankLabel: formatParticipationRankLabel(position, phase),
      })
    }

    items.sort((a, b) => {
      const phaseOrder = { active: 0, upcoming: 1, finished: 2 }
      const d = phaseOrder[a.phase] - phaseOrder[b.phase]
      if (d !== 0) return d
      return `${a.productName} ${a.seasonName}`.localeCompare(
        `${b.productName} ${b.seasonName}`,
        'ru',
      )
    })

    result.set(participant.email, items)
  }

  return result
}

function statsFromUnified(
  stats:
    | {
        rowPrimary: { value: number }[]
        rowLeaderboard: { value: number }[]
      }
    | undefined,
): AdminUserActivityStats {
  const primary = stats?.rowPrimary ?? []
  const leaderboard = stats?.rowLeaderboard ?? []
  return {
    participations: primary[0]?.value ?? 0,
    wins: primary[1]?.value ?? 0,
    solutions: primary[2]?.value ?? 0,
    totalScore: primary[3]?.value ?? 0,
    top3: leaderboard[0]?.value ?? 0,
    top10: leaderboard[1]?.value ?? 0,
    top50: leaderboard[2]?.value ?? 0,
    top100: leaderboard[3]?.value ?? 0,
  }
}

export async function computeAdminUserParticipationsBatch(
  emails: string[],
): Promise<Map<string, AdminUserParticipationsDetail>> {
  const normalized = [...new Set(emails.map((e) => normalizeCompetitionUserKey(e)).filter(Boolean))]
  const result = new Map<string, AdminUserParticipationsDetail>()

  const [competitionMap, bugBountyMap, statsMap] = await Promise.all([
    Promise.resolve(computeCompetitionParticipationsBatch(normalized)),
    computeBugBountyParticipationsBatch(normalized),
    computeUnifiedProfileStatsBatch(normalized),
  ])

  for (const email of normalized) {
    result.set(email, {
      competitions: competitionMap.get(email) ?? [],
      bugBounty: bugBountyMap.get(email) ?? [],
      activityStats: statsFromUnified(statsMap.get(email)),
    })
  }

  return result
}
