import { type NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requirePlatformUsersViewer } from '@/lib/require-root-admin'
import {
  getAllApplicantEmails,
  getCompetitionApplicantEmails,
  getCompetitionIdsForUser,
  loadCompetitions,
  normalizeCompetitionUserKey,
} from '@/shared/lib/competition-storage'
import { computeAdminUserParticipationsBatch } from '@/shared/lib/admin-user-participations'

export async function GET(request: NextRequest) {
  try {
    const denied = await requirePlatformUsersViewer(request)
    if (denied) return denied
    
    const url = new URL(request.url)
    const search = url.searchParams.get('search') || ''
    const role = url.searchParams.get('role') || ''
    const membership = url.searchParams.get('membership') || 'platform'
    const competitionId = url.searchParams.get('competitionId') || ''
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '20')

    const competitionTitles = Object.fromEntries(
      loadCompetitions().map((c) => [c.id, c.title]),
    )
    const allApplicants = getAllApplicantEmails()

    let competitionEmails: string[] | null = null
    if (membership === 'competition' && competitionId) {
      competitionEmails = getCompetitionApplicantEmails(competitionId)
    }
    
    const where: any = {}
    
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { name: { contains: search } },
        { username: { contains: search } },
      ]
    }
    
    if (role) {
      where.role = role
    }

    if (competitionEmails) {
      where.email = { in: competitionEmails.length > 0 ? competitionEmails : ['__none__'] }
    }
    
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          role: true,
          avatar: true,
          createdAt: true,
          lastSeenAt: true,
          emailVerified: true,
          onboardingCompleted: true,
          karma: true,
          score: true,
        },
      }),
      prisma.user.count({ where }),
    ])

    const participationsByEmail = await computeAdminUserParticipationsBatch(
      users.map((u) => u.email),
    )

    const enriched = users.map((user) => {
      const appliedIds = getCompetitionIdsForUser(user.email)
      const inAnyCompetition = allApplicants.has(user.email)
      const detail =
        participationsByEmail.get(normalizeCompetitionUserKey(user.email)) ?? {
          competitions: [],
          bugBounty: [],
          activityStats: {
            participations: 0,
            wins: 0,
            solutions: 0,
            totalScore: 0,
            top3: 0,
            top10: 0,
            top50: 0,
            top100: 0,
          },
        }
      return {
        ...user,
        platformStatus: 'registered' as const,
        competitionStatus: inAnyCompetition ? ('competition_applied' as const) : ('platform_only' as const),
        competitionIds: appliedIds,
        competitionTitles: appliedIds.map((id) => competitionTitles[id] ?? id),
        activityStats: detail.activityStats,
        participations: {
          competitions: detail.competitions,
          bugBounty: detail.bugBounty,
        },
      }
    })
    
    return NextResponse.json({
      users: enriched,
      competitions: loadCompetitions().map((c) => ({ id: c.id, title: c.title })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Error получения пользователей' }, { status: 500 })
  }
}
