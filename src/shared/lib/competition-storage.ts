import fs from 'fs'
import path from 'path'
import type { Competition } from '@/entities/competition/types'
import {
  MANUAL_ALGO_TRADING_ID,
  manualAlgoTradingSeed,
} from '@/entities/competition/model/manual-algo-trading'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const COMPETITIONS_FILE = dataPath('competitions.json')
const PARTICIPANTS_FILE = dataPath('competition-participants.json')
const USER_PROGRESS_FILE = dataPath('user-competition-progress.json')
const PROFILES_FILE = dataPath('profiles.json')
/** Tombstone flag when the featured manual-algo seed was intentionally deleted in admin. */
const MANUAL_ALGO_TOMBSTONE_FILE = dataPath('manual-algo-deleted.flag')

const isFsAvailable =
  typeof fs !== 'undefined' &&
  typeof fs.existsSync === 'function' &&
  typeof fs.readFileSync === 'function' &&
  typeof fs.writeFileSync === 'function'

export type CompetitionParticipantStatus = 'applied' | 'scored'

export interface UserCompetitionScoreHistoryItem {
  score: number
  changedAt: string
  adminNote?: string
}

export interface UserCompetitionProgress {
  competitionId: string
  progress: number
  score?: number
  status: 'in_progress' | 'completed' | 'calculating'
  lastSubmissionAt?: string
  submissionsCount: number
  mentorId?: string
  appliedAt?: string
  adminNote?: string
  /** Выбранные опции по группам критериев (groupId → optionIds) */
  registrationSelections?: Record<string, string[]>
  /** История ручных изменений score/PnL в админке */
  scoreHistory?: UserCompetitionScoreHistoryItem[]
}

export interface CompetitionLeaderboardEntry {
  userId: string
  position: number
  name: string
  username: string | null
  avatar: string | null
  score: number
  status: CompetitionParticipantStatus
  appliedAt: string | null
}

let inMemoryCompetitions: Competition[] | null = null
let inMemoryParticipants: Record<string, string[]> = {}
let inMemoryProgress: Record<string, Record<string, UserCompetitionProgress>> = {}

/** Единый ключ participant в JSON (email в нижнем регистре). */
export function normalizeCompetitionUserKey(email: string): string {
  return email.trim().toLowerCase()
}

export function participantEmailsInclude(list: string[], userEmail: string): boolean {
  const key = normalizeCompetitionUserKey(userEmail)
  return list.some((entry) => normalizeCompetitionUserKey(entry) === key)
}

function ensureDataDir(filePath: string) {
  if (!isFsAvailable) return
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export function loadCompetitions(): Competition[] {
  if (!isFsAvailable) {
    if (!inMemoryCompetitions) inMemoryCompetitions = []
    return inMemoryCompetitions
  }
  try {
    ensureDataDir(COMPETITIONS_FILE)
    if (fs.existsSync(COMPETITIONS_FILE)) {
      return JSON.parse(fs.readFileSync(COMPETITIONS_FILE, 'utf-8')) as Competition[]
    }
  } catch (error) {
    console.error('[competition-storage] load competitions:', error)
  }
  return []
}

let inMemoryManualAlgoDeleted = false

/** Whether the featured manual-algo seed was intentionally deleted via admin. */
export function isManualAlgoDeleted(): boolean {
  if (!isFsAvailable) return inMemoryManualAlgoDeleted
  try {
    return fs.existsSync(MANUAL_ALGO_TOMBSTONE_FILE)
  } catch {
    return inMemoryManualAlgoDeleted
  }
}

/** Ставит метку, что seed-шаблон удалён намеренно — чтобы он не восстанавливался на GET. */
export function markManualAlgoDeleted(): void {
  inMemoryManualAlgoDeleted = true
  if (!isFsAvailable) return
  try {
    ensureDataDir(MANUAL_ALGO_TOMBSTONE_FILE)
    fs.writeFileSync(MANUAL_ALGO_TOMBSTONE_FILE, new Date().toISOString(), 'utf-8')
  } catch (error) {
    console.error('[competition-storage] mark manual-algo deleted:', error)
  }
}

/**
 * Ensures the featured manual-algo template exists in JSON storage and keeps
 * demo copy in sync with `manualAlgoTradingSeed`.
 */
export function ensureManualAlgoInStorage(): Competition[] {
  const list = loadCompetitions()
  const index = list.findIndex((c) => c.id === MANUAL_ALGO_TRADING_ID)

  if (index >= 0) {
    const existing = list[index]
    const synced: Competition = {
      ...manualAlgoTradingSeed,
      ...existing,
      title: manualAlgoTradingSeed.title,
      shortDescription: manualAlgoTradingSeed.shortDescription,
      description: manualAlgoTradingSeed.description,
      organizer: manualAlgoTradingSeed.organizer,
      prize: manualAlgoTradingSeed.prize,
      tags: manualAlgoTradingSeed.tags,
      registrationCriteria: manualAlgoTradingSeed.registrationCriteria,
      rulesSections: manualAlgoTradingSeed.rulesSections,
    }
    if (JSON.stringify(existing) !== JSON.stringify(synced)) {
      const next = [...list]
      next[index] = synced
      saveCompetitions(next)
      return next
    }
    return list
  }

  if (isManualAlgoDeleted()) {
    return list
  }

  const next = [manualAlgoTradingSeed, ...list]
  saveCompetitions(next)
  return next
}

export function saveCompetitions(competitions: Competition[]): void {
  if (!isFsAvailable) {
    inMemoryCompetitions = competitions
    return
  }
  try {
    ensureDataDir(COMPETITIONS_FILE)
    fs.writeFileSync(COMPETITIONS_FILE, JSON.stringify(competitions, null, 2), 'utf-8')
  } catch (error) {
    console.error('[competition-storage] save competitions:', error)
    inMemoryCompetitions = competitions
  }
}

export function createCompetitionId(): string {
  return `comp-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

export function loadParticipants(): Record<string, string[]> {
  if (!isFsAvailable) return inMemoryParticipants
  try {
    if (fs.existsSync(PARTICIPANTS_FILE)) {
      return JSON.parse(fs.readFileSync(PARTICIPANTS_FILE, 'utf-8')) as Record<string, string[]>
    }
  } catch (error) {
    console.error('[competition-storage] load participants:', error)
  }
  return {}
}

export function saveParticipants(participants: Record<string, string[]>) {
  if (!isFsAvailable) {
    inMemoryParticipants = participants
    return
  }
  try {
    ensureDataDir(PARTICIPANTS_FILE)
    fs.writeFileSync(PARTICIPANTS_FILE, JSON.stringify(participants, null, 2))
  } catch (error) {
    console.error('[competition-storage] save participants:', error)
    inMemoryParticipants = participants
  }
}

export function loadUserProgress(): Record<string, Record<string, UserCompetitionProgress>> {
  if (!isFsAvailable) return inMemoryProgress
  try {
    if (fs.existsSync(USER_PROGRESS_FILE)) {
      return JSON.parse(fs.readFileSync(USER_PROGRESS_FILE, 'utf-8')) as Record<
        string,
        Record<string, UserCompetitionProgress>
      >
    }
  } catch (error) {
    console.error('[competition-storage] load progress:', error)
  }
  return {}
}

export function saveUserProgress(
  progress: Record<string, Record<string, UserCompetitionProgress>>,
) {
  if (!isFsAvailable) {
    inMemoryProgress = progress
    return
  }
  try {
    ensureDataDir(USER_PROGRESS_FILE)
    fs.writeFileSync(USER_PROGRESS_FILE, JSON.stringify(progress, null, 2))
  } catch (error) {
    console.error('[competition-storage] save progress:', error)
    inMemoryProgress = progress
  }
}

function loadProfileNames(): Record<string, { name?: string; username?: string; avatar?: string }> {
  if (!isFsAvailable) return {}
  try {
    if (fs.existsSync(PROFILES_FILE)) {
      const data = JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf-8')) as {
        users?: Record<string, { name?: string; username?: string; avatar?: string }>
      }
      return data.users ?? {}
    }
  } catch {
    /* ignore */
  }
  return {}
}

export function ensureParticipantProgress(
  userEmail: string,
  competitionId: string,
): UserCompetitionProgress {
  const email = normalizeCompetitionUserKey(userEmail)
  const all = loadUserProgress()
  if (!all[email]) all[email] = {}
  if (!all[email][competitionId]) {
    all[email][competitionId] = {
      competitionId,
      progress: 0,
      score: 0,
      scoreHistory: [],
      status: 'in_progress',
      submissionsCount: 0,
      appliedAt: new Date().toISOString(),
    }
    saveUserProgress(all)
  } else if (!all[email][competitionId].appliedAt) {
    all[email][competitionId].appliedAt = new Date().toISOString()
    saveUserProgress(all)
  }
  return all[email][competitionId]
}

export function getCompetitionApplicantEmails(competitionId: string): string[] {
  const participants = loadParticipants()
  return participants[competitionId] ?? []
}

export function getAllApplicantEmails(): Set<string> {
  const participants = loadParticipants()
  const emails = new Set<string>()
  for (const list of Object.values(participants)) {
    for (const email of list) emails.add(email)
  }
  return emails
}

export function getCompetitionIdsForUser(userEmail: string): string[] {
  const participants = loadParticipants()
  const ids: string[] = []
  for (const [competitionId, emails] of Object.entries(participants)) {
    if (participantEmailsInclude(emails, userEmail)) ids.push(competitionId)
  }
  return ids
}

export function addCompetitionParticipant(
  competitionId: string,
  userEmail: string,
): boolean {
  const email = normalizeCompetitionUserKey(userEmail)
  if (!email) return false

  const participants = loadParticipants()
  const list = participants[competitionId] ?? []
  if (participantEmailsInclude(list, email)) return false

  participants[competitionId] = [...list, email]
  saveParticipants(participants)
  return true
}

export function buildCompetitionLeaderboard(
  competitionId: string,
  profileOverrides?: Record<
    string,
    { name?: string | null; username?: string | null; avatar?: string | null }
  >,
): CompetitionLeaderboardEntry[] {
  const emails = getCompetitionApplicantEmails(competitionId)
  const progress = loadUserProgress()
  const fileProfiles = loadProfileNames()

  const rows = emails.map((userId) => {
    const progressKey = normalizeCompetitionUserKey(userId)
    const p = progress[progressKey]?.[competitionId] ?? progress[userId]?.[competitionId]
    const score = typeof p?.score === 'number' && !Number.isNaN(p.score) ? p.score : 0
    const override = profileOverrides?.[userId]
    const file = fileProfiles[userId]
    const name =
      override?.name?.trim() ||
      file?.name?.trim() ||
      userId.split('@')[0] ||
      'Participant'
    return {
      userId,
      position: 0,
      name,
      username: override?.username ?? file?.username ?? null,
      avatar: override?.avatar ?? file?.avatar ?? null,
      score,
      status: (score !== 0 ? 'scored' : 'applied') as CompetitionParticipantStatus,
      appliedAt: p?.appliedAt ?? null,
    }
  })

  rows.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ru'))
  return rows.map((row, index) => ({ ...row, position: index + 1 }))
}

export function setParticipantRegistrationSelections(
  competitionId: string,
  userEmail: string,
  selections: Record<string, string[]>,
): UserCompetitionProgress {
  const email = normalizeCompetitionUserKey(userEmail)
  const progress = ensureParticipantProgress(email, competitionId)
  const all = loadUserProgress()
  if (!all[email]) all[email] = {}
  all[email][competitionId] = {
    ...progress,
    registrationSelections: selections,
  }
  saveUserProgress(all)
  return all[email][competitionId]
}

export function getParticipantRegistrationSelections(
  userEmail: string,
  competitionId: string,
): Record<string, string[]> | undefined {
  const email = normalizeCompetitionUserKey(userEmail)
  const all = loadUserProgress()
  return all[email]?.[competitionId]?.registrationSelections
}

export function setParticipantScore(
  competitionId: string,
  userEmail: string,
  score: number,
  adminNote?: string,
): UserCompetitionProgress | null {
  const participants = loadParticipants()
  const list = participants[competitionId] ?? []
  if (!participantEmailsInclude(list, userEmail)) return null

  const email = normalizeCompetitionUserKey(userEmail)
  const competitions = loadCompetitions()
  const competition = competitions.find((c) => c.id === competitionId)
  const isTrading = competition?.scoringMode === 'profit_loss'

  const all = loadUserProgress()
  if (!all[email]) all[email] = {}
  const existing = all[email][competitionId] ?? ensureParticipantProgress(email, competitionId)
  const previousScore = typeof existing.score === 'number' && !Number.isNaN(existing.score) ? existing.score : 0
  const currentHistory = Array.isArray(existing.scoreHistory) ? existing.scoreHistory : []
  const normalizedAdminNote = adminNote?.trim() || undefined
  const shouldAppendHistory = previousScore !== score
  const nextHistory = shouldAppendHistory
    ? [
        ...currentHistory,
        {
          score,
          changedAt: new Date().toISOString(),
          ...(normalizedAdminNote ? { adminNote: normalizedAdminNote } : {}),
        },
      ].slice(-200)
    : currentHistory

  all[email][competitionId] = {
    ...existing,
    competitionId,
    score,
    scoreHistory: nextHistory,
    ...(isTrading
      ? { progress: score, status: 'in_progress' as const }
      : { status: score !== 0 ? ('completed' as const) : existing.status }),
    adminNote: normalizedAdminNote || existing.adminNote,
  }
  saveUserProgress(all)
  return all[email][competitionId]
}
