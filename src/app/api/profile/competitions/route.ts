import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import {
  ensureParticipantProgress,
  getCompetitionIdsForUser,
  loadCompetitions,
  loadUserProgress,
  normalizeCompetitionUserKey,
  saveUserProgress,
  type UserCompetitionProgress,
} from '@/shared/lib/competition-storage'
import { resolveProfileCompetitionUserEmail } from '@/shared/lib/profile-competition-stats'

export const dynamic = 'force-dynamic'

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

export async function GET(request: Request) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')

    if (!targetUserId && !session?.user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const userEmail = await resolveProfileCompetitionUserEmail(
      targetUserId,
      session?.user?.email,
    )

    if (!userEmail) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 },
      )
    }

    const competitions = loadCompetitions()
    const userCompetitionIds = getCompetitionIdsForUser(userEmail)
    const allProgress = loadUserProgress()
    const userProgress = mergeUserProgress(allProgress, userEmail)

    const userCompetitions = competitions
      .filter((c) => userCompetitionIds.includes(c.id))
      .map((competition) => {
        const progress = userProgress[competition.id] ?? {
          competitionId: competition.id,
          progress: 0,
          status: 'in_progress' as const,
          submissionsCount: 0,
        }

        return {
          id: competition.id,
          title: competition.title,
          subtitle: competition.shortDescription,
          progress: progress.progress,
          score: progress.score,
          status: progress.status,
          scoringMode: competition.scoringMode ?? 'score',
          imageUrl:
            competition.profileDesktopImageUrl ||
            competition.profileMobileImageUrl ||
            competition.featuredCardImageUrl ||
            competition.imageUrl ||
            '/competitions/profile-competition-card-bg.png',
          profileMobileImageUrl: competition.profileMobileImageUrl,
          profileDesktopImageUrl: competition.profileDesktopImageUrl,
          imageAdjustments: competition.imageAdjustments,
          iconUrl: competition.iconUrl || '/competitions/unicorn.png',
          competitionSlug: competition.slug ?? competition.id,
          mentorId: progress.mentorId,
          organizer: competition.organizer,
          startDate: competition.startDate,
          endDate: competition.endDate,
          prize: competition.prize,
          competitionType: competition.competitionType,
          credentialActionUrl: competition.credentialActionUrl,
        }
      })

    return NextResponse.json(userCompetitions)
  } catch (error) {
    console.error('Error fetching user competitions:', error)
    return NextResponse.json(
      { error: 'Error при загрузке соревнований' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const userEmail = normalizeCompetitionUserKey(session.user.email || '')
    if (!userEmail) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 },
      )
    }

    const body = await request.json()
    const { competitionId, progress, score, status, mentorId } = body

    if (!competitionId) {
      return NextResponse.json({ error: 'Не указан ID соревнования' }, { status: 400 })
    }

    const allProgress = loadUserProgress()

    if (!allProgress[userEmail]) {
      allProgress[userEmail] = {}
    }

    const currentProgress =
      allProgress[userEmail][competitionId] ??
      ensureParticipantProgress(userEmail, competitionId)

    allProgress[userEmail][competitionId] = {
      ...currentProgress,
      ...(progress !== undefined && { progress }),
      ...(score !== undefined && { score }),
      ...(status !== undefined && { status }),
      ...(mentorId !== undefined && { mentorId }),
    }

    saveUserProgress(allProgress)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating user competition progress:', error)
    return NextResponse.json(
      { error: 'Error при обновлении прогресса' },
      { status: 500 },
    )
  }
}
