import { NextResponse } from 'next/server'
import { resolveCompetitionStorageId } from '@/entities/competition/lib/competition-slug'
import { prisma } from '@/lib/prisma'
import {
  buildCompetitionLeaderboard,
  loadCompetitions,
} from '@/shared/lib/competition-storage'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const competitionId = resolveCompetitionStorageId(loadCompetitions(), params.id)
    if (!competitionId) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const emails = buildCompetitionLeaderboard(competitionId).map((e) => e.userId)

    const users =
      emails.length > 0
        ? await prisma.user.findMany({
            where: { email: { in: emails } },
            select: { email: true, name: true, username: true, avatar: true },
          })
        : []

    const profileMap = Object.fromEntries(
      users.map((u) => [
        u.email,
        { name: u.name, username: u.username, avatar: u.avatar },
      ]),
    )

    const entries = buildCompetitionLeaderboard(competitionId, profileMap)

    return NextResponse.json({
      competitionId,
      entries,
      total: entries.length,
    })
  } catch (error) {
    console.error('[competitions/leaderboard GET]', error)
    return NextResponse.json({ error: 'Error загрузки рейтинга' }, { status: 500 })
  }
}
