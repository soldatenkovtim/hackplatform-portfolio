import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import type { Competition, CompetitionTheme } from '@/entities/competition/types'
import { parseCompetitionDate } from '@/entities/competition/lib/competition-dates'
import {
  buildCompetitionLeaderboard,
  getAllApplicantEmails,
  loadCompetitions,
} from '@/shared/lib/competition-storage'

const GLOBAL_RATING_STATE_FILE = dataPath('global-rating-state.json')

const isFsAvailable =
  typeof fs !== 'undefined' &&
  typeof fs.existsSync === 'function' &&
  typeof fs.readFileSync === 'function' &&
  typeof fs.writeFileSync === 'function'

export type GlobalRatingAwardReason = 'weekly' | 'tournament'

export interface GlobalRatingAward {
  id: string
  userEmail: string
  points: number
  reason: GlobalRatingAwardReason
  competitionId: string
  competitionTitle: string
  position: number
  awardedAt: string
  weekKey?: string
  theme?: CompetitionTheme
}

export interface GlobalRatingState {
  /** Послеdaysя ISO-неделя, для которой уже начислены weekly-очки */
  lastFinalizedWeekKey: string
  /** Лучшая позиция за неделю: `${weekKey}|${competitionId}|${email}` → position (1 лучше) */
  weeklyBestPosition: Record<string, number>
  /** Competitions, по которым уже выданы финальные очки турнира */
  tournamentAwardedCompetitionIds: string[]
  awards: GlobalRatingAward[]
}

export type GlobalRatingCategory = string

let inMemoryState: GlobalRatingState | null = null

function defaultState(): GlobalRatingState {
  return {
    lastFinalizedWeekKey: '',
    weeklyBestPosition: {},
    tournamentAwardedCompetitionIds: [],
    awards: [],
  }
}

function ensureDataDir() {
  if (!isFsAvailable) return
  const dir = path.dirname(GLOBAL_RATING_STATE_FILE)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

export function loadGlobalRatingState(): GlobalRatingState {
  if (!isFsAvailable) {
    if (!inMemoryState) inMemoryState = defaultState()
    return inMemoryState
  }
  try {
    if (fs.existsSync(GLOBAL_RATING_STATE_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(GLOBAL_RATING_STATE_FILE, 'utf-8'),
      ) as Partial<GlobalRatingState>
      return {
        ...defaultState(),
        ...parsed,
        weeklyBestPosition: parsed.weeklyBestPosition ?? {},
        tournamentAwardedCompetitionIds: parsed.tournamentAwardedCompetitionIds ?? [],
        awards: parsed.awards ?? [],
      }
    }
  } catch (error) {
    console.error('[global-rating] load state:', error)
  }
  return defaultState()
}

function saveGlobalRatingState(state: GlobalRatingState): void {
  if (!isFsAvailable) {
    inMemoryState = state
    return
  }
  try {
    ensureDataDir()
    fs.writeFileSync(GLOBAL_RATING_STATE_FILE, JSON.stringify(state, null, 2), 'utf-8')
  } catch (error) {
    console.error('[global-rating] save state:', error)
    inMemoryState = state
  }
}

/** ISO-неделя: 2026-W21 */
export function getISOWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

/** Points за удержание позиции в течение недели (лучшая позиция за неделю). */
export function weeklyPointsForPosition(position: number): number {
  if (position === 1) return 3
  if (position >= 2 && position <= 5) return 2
  if (position >= 6 && position <= 10) return 1
  return 0
}

/** Финал турнира: 1 → 10, 2 → 9, …, 10 → 1 */
export function tournamentPointsForPosition(position: number): number {
  if (position < 1 || position > 10) return 0
  return 11 - position
}

function isCompetitionEnded(competition: Competition): boolean {
  const end = parseCompetitionDate(competition.endDate)
  const now = new Date()
  if (competition.status === 'closed' || competition.status === 'reviewing') return true
  return !Number.isNaN(end.getTime()) && end < now
}

function isCompetitionActiveForWeekly(competition: Competition): boolean {
  if (competition.status === 'draft') return false
  if (isCompetitionEnded(competition)) return false
  return true
}

function weeklyTrackKey(weekKey: string, competitionId: string, userEmail: string): string {
  return `${weekKey}|${competitionId}|${userEmail.toLowerCase()}`
}

function pushAward(
  state: GlobalRatingState,
  award: Omit<GlobalRatingAward, 'id'>,
): void {
  state.awards.push({
    ...award,
    id: `${award.reason}-${award.competitionId}-${award.userEmail}-${award.awardedAt}-${award.points}`,
  })
}

function finalizeWeek(state: GlobalRatingState, weekKey: string, competitions: Competition[]): void {
  if (!weekKey) return
  const compById = Object.fromEntries(competitions.map((c) => [c.id, c]))
  const prefix = `${weekKey}|`

  for (const [key, bestPosition] of Object.entries(state.weeklyBestPosition)) {
    if (!key.startsWith(prefix)) continue
    const parts = key.slice(prefix.length).split('|')
    const competitionId = parts[0]
    const userEmail = parts.slice(1).join('|')
    const competition = compById[competitionId]
    if (!competition) continue

    const points = weeklyPointsForPosition(bestPosition)
    if (points <= 0) continue

    const already = state.awards.some(
      (a) =>
        a.reason === 'weekly' &&
        a.weekKey === weekKey &&
        a.competitionId === competitionId &&
        a.userEmail === userEmail,
    )
    if (already) continue

    pushAward(state, {
      userEmail,
      points,
      reason: 'weekly',
      competitionId,
      competitionTitle: competition.title,
      position: bestPosition,
      awardedAt: new Date().toISOString(),
      weekKey,
      theme: competition.theme,
    })
  }

  for (const key of Object.keys(state.weeklyBestPosition)) {
    if (key.startsWith(prefix)) delete state.weeklyBestPosition[key]
  }
}

function awardTournamentIfNeeded(state: GlobalRatingState, competition: Competition): void {
  if (!isCompetitionEnded(competition)) return
  if (state.tournamentAwardedCompetitionIds.includes(competition.id)) return

  const board = buildCompetitionLeaderboard(competition.id)
  const top = board.filter((e) => e.position <= 10 && e.score !== 0)

  for (const entry of top) {
    const points = tournamentPointsForPosition(entry.position)
    if (points <= 0) continue
    const email = entry.userId.toLowerCase()

    pushAward(state, {
      userEmail: email,
      points,
      reason: 'tournament',
      competitionId: competition.id,
      competitionTitle: competition.title,
      position: entry.position,
      awardedAt: new Date().toISOString(),
      theme: competition.theme,
    })
  }

  state.tournamentAwardedCompetitionIds.push(competition.id)
}

function trackWeeklyBestPositions(
  state: GlobalRatingState,
  weekKey: string,
  competition: Competition,
): void {
  if (!isCompetitionActiveForWeekly(competition)) return

  const board = buildCompetitionLeaderboard(competition.id)
  for (const entry of board) {
    if (entry.position > 10 || entry.score === 0) continue
    const email = entry.userId.toLowerCase()
    const key = weeklyTrackKey(weekKey, competition.id, email)
    const prev = state.weeklyBestPosition[key]
    state.weeklyBestPosition[key] =
      prev === undefined ? entry.position : Math.min(prev, entry.position)
  }
}

/**
 * Синхронизирует глобальный рейтинг с рейтингами всех competitions.
 * Вызывать перед отдачей /api/profile/leaderboard.
 */
export function syncGlobalRating(): GlobalRatingState {
  const state = loadGlobalRatingState()
  const competitions = loadCompetitions()
  const currentWeek = getISOWeekKey()

  if (state.lastFinalizedWeekKey && state.lastFinalizedWeekKey !== currentWeek) {
    finalizeWeek(state, state.lastFinalizedWeekKey, competitions)
  } else if (!state.lastFinalizedWeekKey) {
    state.lastFinalizedWeekKey = currentWeek
  }

  for (const competition of competitions) {
    trackWeeklyBestPositions(state, currentWeek, competition)
    awardTournamentIfNeeded(state, competition)
  }

  state.lastFinalizedWeekKey = currentWeek
  saveGlobalRatingState(state)
  return state
}

export function awardMatchesCategory(
  award: GlobalRatingAward,
  category: GlobalRatingCategory,
): boolean {
  if (category === 'global') return true
  return award.competitionId === category
}

export function sumUserGlobalPoints(
  userEmail: string,
  state: GlobalRatingState,
  options: { category?: GlobalRatingCategory; period?: 'month' | 'all_time' } = {},
): number {
  const email = userEmail.toLowerCase()
  const category = options.category ?? 'global'
  const monthAgo = new Date()
  monthAgo.setDate(monthAgo.getDate() - 30)

  return state.awards.reduce((sum, award) => {
    if (award.userEmail !== email) return sum
    if (!awardMatchesCategory(award, category)) return sum
    if (options.period === 'month' && new Date(award.awardedAt) < monthAgo) return sum
    return sum + award.points
  }, 0)
}

function parseWeeklyTrackKey(key: string): {
  weekKey: string
  competitionId: string
  userEmail: string
} | null {
  const parts = key.split('|')
  if (parts.length < 3) return null
  return {
    weekKey: parts[0],
    competitionId: parts[1],
    userEmail: parts.slice(2).join('|').toLowerCase(),
  }
}

export function buildGlobalRatingTotals(
  state: GlobalRatingState,
  options: { category?: GlobalRatingCategory; period?: 'month' | 'all_time' } = {},
): Map<string, number> {
  const totals = new Map<string, number>()
  const category = options.category ?? 'global'
  const monthAgo = new Date()
  monthAgo.setDate(monthAgo.getDate() - 30)

  for (const award of state.awards) {
    if (!awardMatchesCategory(award, category)) continue
    if (options.period === 'month' && new Date(award.awardedAt) < monthAgo) continue
    const email = award.userEmail.toLowerCase()
    totals.set(email, (totals.get(email) ?? 0) + award.points)
  }

  const currentWeek = getISOWeekKey()
  const competitions = loadCompetitions()
  const compById = Object.fromEntries(competitions.map((c) => [c.id, c]))

  for (const [key, bestPosition] of Object.entries(state.weeklyBestPosition)) {
    const parsed = parseWeeklyTrackKey(key)
    if (!parsed || parsed.weekKey !== currentWeek) continue

    const competition = compById[parsed.competitionId]
    if (!competition) continue

    const pseudoAward: GlobalRatingAward = {
      id: '',
      userEmail: parsed.userEmail,
      points: 0,
      reason: 'weekly',
      competitionId: parsed.competitionId,
      competitionTitle: competition.title,
      position: bestPosition,
      awardedAt: new Date().toISOString(),
      weekKey: currentWeek,
      theme: competition.theme,
    }
    if (!awardMatchesCategory(pseudoAward, category)) continue

    const alreadyFinalized = state.awards.some(
      (a) =>
        a.reason === 'weekly' &&
        a.weekKey === currentWeek &&
        a.competitionId === parsed.competitionId &&
        a.userEmail === parsed.userEmail,
    )
    if (alreadyFinalized) continue

    const points = weeklyPointsForPosition(bestPosition)
    if (points <= 0) continue

    totals.set(parsed.userEmail, (totals.get(parsed.userEmail) ?? 0) + points)
  }

  return totals
}

/** Все email, у кого есть заявки or начисления */
export function collectGlobalRatingParticipantEmails(state: GlobalRatingState): string[] {
  const emails = new Set<string>(getAllApplicantEmails())
  for (const award of state.awards) {
    emails.add(award.userEmail.toLowerCase())
  }
  return [...emails]
}
