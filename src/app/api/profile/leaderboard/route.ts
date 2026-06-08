import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  buildCompetitionLeaderboard,
  loadCompetitions,
} from '@/shared/lib/competition-storage'
import type { CompetitionScoringMode } from '@/entities/competition/types'

export interface LeaderboardEntry {
  id: string
  username?: string | null
  position: number
  name: string
  avatar?: string | null
  title?: string
  score: number
  isCurrentUser?: boolean
}

export type LeaderboardCategory = string
export type LeaderboardPeriod = 'month' | 'all_time'

const PREVIEW_COUNT = 4

export async function GET(request: Request) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const category = (searchParams.get('category') || 'global') as LeaderboardCategory
    const period = (searchParams.get('period') || 'all_time') as LeaderboardPeriod
    const search = (searchParams.get('search') || '').trim().toLowerCase()

    const currentUserEmail = session?.user?.email?.toLowerCase() ?? ''
    const currentUserId = (session?.user as { id?: string } | undefined)?.id ?? ''

    const competitions = loadCompetitions()
    const selectedCompetition =
      competitions.find((competition) => competition.id === category) ??
      (category === 'global' ? competitions[0] : undefined)
    const scoringMode: CompetitionScoringMode = selectedCompetition?.scoringMode ?? 'score'

    const rawEntries = selectedCompetition
      ? buildCompetitionLeaderboard(selectedCompetition.id)
      : []
    const participantEmails = rawEntries.map((entry) => entry.userId.toLowerCase())

    const users =
      participantEmails.length > 0
        ? await prisma.user.findMany({
            where: { email: { in: participantEmails } },
            select: {
              id: true,
              email: true,
              name: true,
              username: true,
              avatar: true,
              position: true,
            },
          })
        : []

    const userByEmail = Object.fromEntries(
      users.map((u) => [u.email.toLowerCase(), u]),
    )

    const profileMap = Object.fromEntries(
      users.map((u) => [
        u.email.toLowerCase(),
        { name: u.name, username: u.username, avatar: u.avatar },
      ]),
    )

    const entries = (selectedCompetition
      ? buildCompetitionLeaderboard(selectedCompetition.id, profileMap)
      : []
    ).map((entry) => ({
      id: entry.userId.toLowerCase(),
      username: entry.username,
      position: entry.position,
      name: entry.name,
      avatar: entry.avatar,
      title: undefined,
      score: entry.score,
      isCurrentUser: entry.userId.toLowerCase() === currentUserEmail,
    }))

    let filteredEntries = entries
    if (search) {
      filteredEntries = entries.filter((entry) => entry.name.toLowerCase().includes(search))
    }

    const previewTop = filteredEntries.slice(0, PREVIEW_COUNT)
    const currentUserEntry = entries.find((e) => e.isCurrentUser) ?? null
    const isUserInPreview = previewTop.some((e) => e.isCurrentUser)

    let dbUser: {
      avatar: string | null
      email: string
      name: string | null
      position: string | null
      username: string | null
    } | null = null

    if (currentUserEmail || currentUserId) {
      dbUser =
        userByEmail[currentUserEmail] ??
        (currentUserId
          ? await prisma.user.findUnique({
              where: { id: currentUserId },
              select: {
                avatar: true,
                email: true,
                name: true,
                position: true,
                username: true,
              },
            })
          : null)
    }

    const currentUserAvatar = dbUser?.avatar ?? null

    let pinnedCurrentUser: LeaderboardEntry | null = null
    if ((currentUserEmail || currentUserId) && !isUserInPreview) {
      if (currentUserEntry) {
        pinnedCurrentUser = currentUserEntry
      } else if (dbUser || session?.user) {
        const name =
          dbUser?.name?.trim() ||
          session?.user?.name?.trim() ||
          currentUserEmail.split('@')[0] ||
          'Вы'
        pinnedCurrentUser = {
          id: currentUserEmail || currentUserId,
          username: dbUser?.username ?? null,
          position: 0,
          name,
          avatar: currentUserAvatar,
          title: dbUser?.position ?? undefined,
          score: 0,
          isCurrentUser: true,
        }
      }
    }

    return NextResponse.json({
      entries: filteredEntries,
      currentUser: pinnedCurrentUser,
      currentUserAvatar,
      totalParticipants: entries.length,
      period,
      category,
      competitionId: selectedCompetition?.id ?? null,
      scoringMode,
    })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json({ error: 'Error при загрузке рейтинга' }, { status: 500 })
  }
}
