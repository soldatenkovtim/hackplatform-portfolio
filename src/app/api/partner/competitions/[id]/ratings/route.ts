import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { CompetitionRating, CompetitionRatingsSummary } from '@/entities/competition/types'
import {
  calculateCompetitionNps,
  getCompetitionRatingCriteria,
  getCriterionAverages,
  normalizeRatingScores,
} from '@/entities/competition/lib/rating-criteria'
import { loadCompetitions } from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'

const RATINGS_FILE = dataPath('competition-ratings.json')

const isFsAvailable =
  typeof fs !== 'undefined' &&
  typeof fs.existsSync === 'function' &&
  typeof fs.readFileSync === 'function'

interface RatingsData {
  ratings: CompetitionRating[]
}

function loadRatings(): RatingsData {
  if (!isFsAvailable) {
    return { ratings: [] }
  }

  try {
    if (fs.existsSync(RATINGS_FILE)) {
      const fileContent = fs.readFileSync(RATINGS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading ratings:', error)
  }

  return { ratings: [] }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const userRole = (session.user as { role?: string })?.role
    const userId = (session.user as { id?: string })?.id || session.user.email
    const userEmail = session.user?.email

    const isAdmin =
      userRole === 'admin' ||
      userId === 'admin-1'
    const isPartner =
      userRole === 'partner' || userId === 'partner-1' || userEmail === 'partner@example.com'

    if (!isAdmin && !isPartner) {
      return NextResponse.json(
        { error: 'Доступ запрещен. Требуются права партнера или администратора.' },
        { status: 403 },
      )
    }

    const competitionId = params.id
    const competitions = loadCompetitions()
    const competition = competitions.find((c) => c.id === competitionId)
    if (!competition) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const criteria = getCompetitionRatingCriteria(competition)
    const ratingsData = loadRatings()
    const competitionRatings = ratingsData.ratings
      .filter((r) => r.competitionId === competitionId)
      .map((r) => ({
        ...r,
        scores: normalizeRatingScores(r, criteria),
      }))

    const criterionAverages = getCriterionAverages(competitionRatings, criteria)
    const nps = calculateCompetitionNps(competitionRatings, criteria)

    const summary: CompetitionRatingsSummary = {
      competitionId,
      totalRatings: competitionRatings.length,
      nps,
      criterionAverages,
      criteria,
      ratings: competitionRatings,
    }

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Error fetching ratings for partner:', error)
    return NextResponse.json({ error: 'Error при загрузке оценок' }, { status: 500 })
  }
}
