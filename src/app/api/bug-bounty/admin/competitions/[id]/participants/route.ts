import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyCompetitionManager } from '@/shared/lib/bug-bounty/competition-admin-auth'
import {
  buildCompetitionLeaderboard,
  getCompetitionApplicantEmails,
  getParticipantRegistrationSelections,
  loadCompetitions,
  loadUserProgress,
  setParticipantScore,
} from '@/shared/lib/competition-storage'
import { syncGlobalRating } from '@/shared/lib/global-rating'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await verifyCompetitionManager(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const competitionId = params.id
  const competitions = loadCompetitions()
  const competition = competitions.find((c) => c.id === competitionId)
  if (!competition) {
    return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
  }

  const emails = getCompetitionApplicantEmails(competitionId)
  const progress = loadUserProgress()

  const users =
    emails.length > 0
      ? await prisma.user.findMany({
          where: { email: { in: emails } },
          select: {
            id: true,
            email: true,
            name: true,
            username: true,
            avatar: true,
            createdAt: true,
          },
        })
      : []

  const userByEmail = Object.fromEntries(users.map((u) => [u.email, u]))

  const credentials = await prisma.competitionCredential.findMany({
    where: { competitionId, assignedTo: { not: null } },
    select: { assignedTo: true, apiKey: true, login: true, password: true },
  })
  const credentialByEmail = Object.fromEntries(
    credentials.map((c) => [c.assignedTo!, { apiKey: c.apiKey, login: c.login, password: c.password }]),
  )

  const participants = emails.map((email) => {
    const u = userByEmail[email]
    const p = progress[email]?.[competitionId]
    const score = typeof p?.score === 'number' ? p.score : 0
    const cred = credentialByEmail[email] ?? null
    return {
      userEmail: email,
      userId: u?.id ?? null,
      name: u?.name ?? email.split('@')[0],
      username: u?.username ?? null,
      avatar: u?.avatar ?? null,
      platformRegisteredAt: u?.createdAt?.toISOString() ?? null,
      appliedAt: p?.appliedAt ?? null,
      score,
      adminNote: p?.adminNote ?? null,
      scoreHistory: Array.isArray(p?.scoreHistory) ? p.scoreHistory : [],
      registrationSelections: getParticipantRegistrationSelections(email, competitionId) ?? null,
      membershipStatus: score !== 0 ? ('scored' as const) : ('applied' as const),
      credential: cred,
    }
  })

  participants.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ru'))

  return NextResponse.json({
    competition: {
      id: competition.id,
      title: competition.title,
      scoringMode: competition.scoringMode ?? 'score',
      registrationCriteria: competition.registrationCriteria ?? [],
    },
    participants,
    leaderboard: buildCompetitionLeaderboard(
      competitionId,
      Object.fromEntries(
        users.map((u) => [
          u.email,
          { name: u.name, username: u.username, avatar: u.avatar },
        ]),
      ),
    ),
  })
}

type PatchBody = {
  updates?: Array<{ userEmail: string; score: number; adminNote?: string }>
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await verifyCompetitionManager(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const competitionId = params.id
  let body: PatchBody
  try {
    body = (await request.json()) as PatchBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const updates = body.updates
  if (!Array.isArray(updates) || updates.length === 0) {
    return NextResponse.json({ error: 'Передайте updates[]' }, { status: 400 })
  }

  const competitions = loadCompetitions()
  const competition = competitions.find((c) => c.id === competitionId)
  const allowNegative = competition?.scoringMode === 'profit_loss'

  const saved: Array<{ userEmail: string; score: number }> = []
  for (const row of updates) {
    const email = typeof row.userEmail === 'string' ? row.userEmail.trim().toLowerCase() : ''
    const score = row.score
    if (
      !email ||
      typeof score !== 'number' ||
      Number.isNaN(score) ||
      (!allowNegative && score < 0)
    ) {
      return NextResponse.json(
        { error: `Некорректные данные для ${email || 'участника'}` },
        { status: 400 },
      )
    }
    const result = setParticipantScore(competitionId, email, score, row.adminNote)
    if (!result) {
      return NextResponse.json(
        { error: `Пользователь ${email} не зааплаился на это соревнование` },
        { status: 404 },
      )
    }
    saved.push({ userEmail: email, score })
  }

  syncGlobalRating()

  return NextResponse.json({
    ok: true,
    saved,
    leaderboard: buildCompetitionLeaderboard(competitionId),
  })
}
