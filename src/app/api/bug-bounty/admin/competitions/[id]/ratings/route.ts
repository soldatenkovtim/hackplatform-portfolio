import { NextRequest, NextResponse } from 'next/server'
import type { CompetitionRating } from '@/entities/competition/types'
import { verifyCompetitionManager } from '@/shared/lib/bug-bounty/competition-admin-auth'
import {
  calculateCompetitionNps,
  getCompetitionRatingCriteria,
  getCriterionAverages,
  normalizeRatingScores,
  scoreToDisplayValue,
} from '@/entities/competition/lib/rating-criteria'
import { loadCompetitions } from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'

export const dynamic = 'force-dynamic'

const RATINGS_FILE = dataPath('competition-ratings.json')

const isFsAvailable =
  typeof fs !== 'undefined' &&
  typeof fs.existsSync === 'function' &&
  typeof fs.readFileSync === 'function'

function loadRatings(): CompetitionRating[] {
  if (!isFsAvailable) return []
  try {
    if (fs.existsSync(RATINGS_FILE)) {
      const data = JSON.parse(fs.readFileSync(RATINGS_FILE, 'utf-8')) as {
        ratings?: CompetitionRating[]
      }
      return data.ratings ?? []
    }
  } catch (error) {
    console.error('[admin/competitions/ratings] load:', error)
  }
  return []
}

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

  const criteria = getCompetitionRatingCriteria(competition)
  const rawRatings = loadRatings().filter((r) => r.competitionId === competitionId)
  const ratings = rawRatings
    .map((r) => ({
      ...r,
      scores: normalizeRatingScores(r, criteria),
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const criterionAverages = getCriterionAverages(ratings, criteria)
  const nps = calculateCompetitionNps(ratings, criteria)

  return NextResponse.json({
    competition: {
      id: competition.id,
      title: competition.title,
    },
    criteria,
    ratings,
    summary: {
      total: ratings.length,
      nps,
      criterionAverages,
      criterionAveragesDisplay: Object.fromEntries(
        criteria.map((c) => [
          c.id,
          scoreToDisplayValue(criterionAverages[c.id] ?? 0, 10),
        ]),
      ),
    },
  })
}
