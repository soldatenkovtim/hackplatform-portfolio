import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { Competition } from '@/entities/competition/types'
import { isTradingCompetition } from '@/entities/competition/lib/competition-format'
import {
  areSelectionsSuperset,
  normalizeRegistrationSelections,
  validateRegistrationSelections,
} from '@/entities/competition/lib/registration-criteria'
import { resolveCompetitionStorageId } from '@/entities/competition/lib/competition-slug'
import {
  addCompetitionParticipant,
  ensureParticipantProgress,
  getParticipantRegistrationSelections,
  loadCompetitions,
  loadParticipants,
  normalizeCompetitionUserKey,
  participantEmailsInclude,
  setParticipantRegistrationSelections,
} from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'
import path from 'path'

const DATA_FILE = dataPath('competitions.json')
const PARTICIPANTS_FILE = dataPath('competition-participants.json')
const RATINGS_FILE = dataPath('competition-ratings.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

let inMemoryCompetitions: Competition[] | null = null
let inMemoryParticipants: Record<string, string[]> = {}

function loadCompetitionsLocal(): Competition[] {
  const fromStorage = loadCompetitions()
  if (fromStorage.length > 0) return fromStorage
  if (!isFsAvailable) {
    if (!inMemoryCompetitions) {
      inMemoryCompetitions = []
    }
    return inMemoryCompetitions
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading competitions:', error)
  }

  return []
}

function saveCompetitions(competitions: Competition[]) {
  if (!isFsAvailable) {
    inMemoryCompetitions = competitions
    return
  }

  try {
    const dir = path.dirname(DATA_FILE)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(competitions, null, 2))
  } catch (error) {
    console.error('Error saving competitions:', error)
  }
}

function loadParticipantsLocal(): Record<string, string[]> {
  const fromStorage = loadParticipants()
  if (Object.keys(fromStorage).length > 0) return fromStorage
  if (!isFsAvailable) return inMemoryParticipants
  try {
    if (fs.existsSync(PARTICIPANTS_FILE)) {
      const fileContent = fs.readFileSync(PARTICIPANTS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading participants:', error)
  }
  return {}
}

function userHasRated(competitionId: string, userEmail: string): boolean {
  if (!isFsAvailable) return false
  try {
    if (!fs.existsSync(RATINGS_FILE)) return false
    const data = JSON.parse(fs.readFileSync(RATINGS_FILE, 'utf-8')) as {
      ratings?: Array<{ competitionId: string; userId: string }>
    }
    return (
      data.ratings?.some(
        (r) => r.competitionId === competitionId && r.userId === userEmail,
      ) ?? false
    )
  } catch {
    return false
  }
}

function getUserIdentifier(user: { email?: string | null }): string {
  const email = user?.email || ''
  return email ? normalizeCompetitionUserKey(email) : ''
}

type CredentialStatus = 'assigned' | 'pending' | 'none'

type AssignedCredential = {
  apiKey?: string | null
  login?: string | null
  password?: string | null
} | null

async function ensureUserCredential(
  competitionId: string,
  userEmail: string,
  shouldQueueWhenNoCredentials: boolean,
): Promise<{ status: CredentialStatus; credential: AssignedCredential }> {
  const { prisma } = await import('@/lib/prisma')

  const existingCredential = await prisma.competitionCredential.findFirst({
    where: { competitionId, assignedTo: userEmail },
    orderBy: { createdAt: 'asc' },
  })

  if (existingCredential) {
    return {
      status: 'assigned',
      credential: {
        apiKey: existingCredential.apiKey,
        login: existingCredential.login,
        password: existingCredential.password,
      },
    }
  }

  const freeCredential = await prisma.competitionCredential.findFirst({
    where: { competitionId, assignedTo: null },
    orderBy: { createdAt: 'asc' },
  })

  if (freeCredential) {
    const updated = await prisma.competitionCredential.update({
      where: { id: freeCredential.id },
      data: { assignedTo: userEmail, assignedAt: new Date() },
    })

    return {
      status: 'assigned',
      credential: {
        apiKey: updated.apiKey,
        login: updated.login,
        password: updated.password,
      },
    }
  }

  if (!shouldQueueWhenNoCredentials) {
    return { status: 'none', credential: null }
  }

  await prisma.competitionCredentialWaitlist.upsert({
    where: { competitionId_userEmail: { competitionId, userEmail } },
    create: { competitionId, userEmail },
    update: {},
  })

  return { status: 'pending', credential: null }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({
        isParticipating: false,
        hasRated: false,
        registrationSelections: null,
      })
    }

    const competitionId = resolveCompetitionStorageId(loadCompetitionsLocal(), params.id)
    if (!competitionId) {
      return NextResponse.json({
        isParticipating: false,
        hasRated: false,
        registrationSelections: null,
      })
    }

    const userEmail = getUserIdentifier(session.user)

    if (!userEmail) {
      return NextResponse.json({
        isParticipating: false,
        hasRated: false,
        registrationSelections: null,
      })
    }

    const participants = loadParticipantsLocal()
    const competitionParticipants = participants[competitionId] || []
    const isParticipating = participantEmailsInclude(competitionParticipants, userEmail)

    return NextResponse.json({
      isParticipating,
      hasRated: userHasRated(competitionId, userEmail),
      registrationSelections: isParticipating
        ? getParticipantRegistrationSelections(userEmail, competitionId) ?? null
        : null,
    })
  } catch (error) {
    console.error('Error checking participation:', error)
    return NextResponse.json({
      isParticipating: false,
      hasRated: false,
      registrationSelections: null,
    })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const userEmail = getUserIdentifier(session.user)

    if (!userEmail) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 },
      )
    }

    const competitions = loadCompetitionsLocal()

    if (!competitions || competitions.length === 0) {
      return NextResponse.json({ error: 'Competitions не найдены' }, { status: 404 })
    }

    const competitionId = resolveCompetitionStorageId(competitions, params.id)
    if (!competitionId) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const competition = competitions.find((c) => c.id === competitionId)

    if (!competition) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const now = new Date()
    const endDate = new Date(competition.endDate)
    const isTimeExpired = now > endDate

    if (competition.status !== 'open' && isTimeExpired) {
      return NextResponse.json(
        { error: 'Соревнование не открыто для участия' },
        { status: 400 },
      )
    }

    let body: { selections?: unknown } = {}
    try {
      body = (await request.json()) as { selections?: unknown }
    } catch {
      body = {}
    }

    const participants = loadParticipantsLocal()
    const competitionParticipants = participants[competitionId] || []
    const alreadyParticipating = participantEmailsInclude(competitionParticipants, userEmail)

    const trading = isTradingCompetition(competition)
    const selections = normalizeRegistrationSelections(body.selections)
    const hasSelectionUpdate = selections !== null

    if (alreadyParticipating && !trading) {
      return NextResponse.json(
        { error: 'Вы уже участвуете в этом соревновании' },
        { status: 400 },
      )
    }

    const existingSelections = alreadyParticipating
      ? getParticipantRegistrationSelections(userEmail, competitionId) ?? {}
      : {}

    if (trading && hasSelectionUpdate) {
      const validationError = validateRegistrationSelections(
        competition.registrationCriteria,
        selections ?? {},
      )
      if (validationError) {
        return NextResponse.json({ error: validationError }, { status: 400 })
      }

      if (
        alreadyParticipating &&
        !areSelectionsSuperset(existingSelections, selections ?? {})
      ) {
        return NextResponse.json(
          { error: 'Ранее выбранные варианты нельзя снять, можно только добавить новые' },
          { status: 400 },
        )
      }
    }

    if (alreadyParticipating) {
      const nextSelections = hasSelectionUpdate ? (selections ?? {}) : existingSelections
      let credentialResult: { status: CredentialStatus; credential: AssignedCredential } = {
        status: 'none',
        credential: null,
      }

      if (trading) {
        setParticipantRegistrationSelections(competitionId, userEmail, nextSelections)
        try {
          credentialResult = await ensureUserCredential(
            competitionId,
            userEmail,
            Boolean(competition.competitionType),
          )
        } catch (credError) {
          console.error('[participate] credential assignment for existing participant:', credError)
        }
      }

      return NextResponse.json({
        success: true,
        message:
          credentialResult.status === 'pending'
            ? 'Profile участия обновлен. Учётные данные будут выданы, когда появятся свободные.'
            : 'Profile участия обновлен',
        participantsCount: competition.participantsCount,
        registrationSelections: nextSelections,
        credentialStatus: credentialResult.status,
        credential: credentialResult.credential,
      })
    }

    addCompetitionParticipant(competitionId, userEmail)
    ensureParticipantProgress(userEmail, competitionId)

    try {
      const { prisma } = await import('@/lib/prisma')
      const dbUser = await prisma.user.findUnique({
        where: { email: userEmail },
        select: { id: true },
      })
      if (dbUser) {
        await prisma.user.update({
          where: { id: dbUser.id },
          data: { competitionsParticipated: { increment: 1 } },
        })
      }
    } catch (syncError) {
      console.error('[participate] competitionsParticipated sync:', syncError)
    }

    if (trading) {
      setParticipantRegistrationSelections(
        competitionId,
        userEmail,
        hasSelectionUpdate ? (selections ?? {}) : {},
      )
    }

    const competitionIndex = competitions.findIndex((c) => c.id === competitionId)
    if (competitionIndex !== -1) {
      competitions[competitionIndex].participantsCount += 1
      saveCompetitions(competitions)
    }

    let credentialStatus: CredentialStatus = 'none'
    let assignedCredential: AssignedCredential = null

    try {
      const result = await ensureUserCredential(
        competitionId,
        userEmail,
        Boolean(competition.competitionType),
      )
      credentialStatus = result.status
      assignedCredential = result.credential
    } catch (credError) {
      console.error('[participate] credential assignment:', credError)
    }

    return NextResponse.json({
      success: true,
      message: credentialStatus === 'pending'
        ? 'Вы зарегистрированы. Учётные данные будут выданы, когда появятся свободные.'
        : 'Вы успешно зарегистрированы на соревнование',
      participantsCount:
        competitions[competitionIndex]?.participantsCount ||
        competition.participantsCount + 1,
      registrationSelections: hasSelectionUpdate ? (selections ?? {}) : {},
      credentialStatus,
      credential: assignedCredential,
    })
  } catch (error: unknown) {
    console.error('Error participating in competition:', error)
    const errorMessage =
      error instanceof Error ? error.message : 'Error при регистрации на соревнование'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
