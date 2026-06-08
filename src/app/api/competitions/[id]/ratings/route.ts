import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { CompetitionRating } from '@/entities/competition/types'
import {
  getCompetitionRatingCriteria,
  normalizeRatingScores,
} from '@/entities/competition/lib/rating-criteria'
import { findCompetitionBySlugOrId } from '@/entities/competition/lib/competition-slug'
import { loadCompetitions } from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'
import path from 'path'

const RATINGS_FILE = dataPath('competition-ratings.json')

const isFsAvailable =
  typeof fs !== 'undefined' &&
  typeof fs.existsSync === 'function' &&
  typeof fs.readFileSync === 'function' &&
  typeof fs.writeFileSync === 'function'

if (isFsAvailable) {
  const dataDir = path.dirname(RATINGS_FILE)
  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true })
    } catch (error) {
      console.warn('Could not create data directory:', error)
    }
  }
}

interface RatingsData {
  ratings: CompetitionRating[]
}

let inMemoryRatings: RatingsData | null = null

function loadRatings(): RatingsData {
  if (!isFsAvailable) {
    if (!inMemoryRatings) {
      inMemoryRatings = { ratings: [] }
    }
    return inMemoryRatings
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

function saveRatings(data: RatingsData) {
  if (!isFsAvailable) {
    inMemoryRatings = data
    return
  }

  try {
    fs.writeFileSync(RATINGS_FILE, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving ratings:', error)
    inMemoryRatings = data
  }
}

function resolveCompetition(competitionId: string) {
  const competitions = loadCompetitions()
  return findCompetitionBySlugOrId(competitions, competitionId)
}

function parseLegacyBody(body: Record<string, unknown>): Record<string, number> | null {
  const legacyMap: Record<string, string> = {
    hackathonRating: 'championship',
    toolsRating: 'tool',
    tasksRating: 'tasks',
    originalityRating: 'originality',
  }
  const scores: Record<string, number> = {}
  let hasAny = false
  for (const [legacyKey, criterionId] of Object.entries(legacyMap)) {
    const val = body[legacyKey]
    if (typeof val === 'number') {
      scores[criterionId] = val
      hasAny = true
    }
  }
  return hasAny ? scores : null
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const competition = resolveCompetition(params.id)
    if (!competition) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const criteria = getCompetitionRatingCriteria(competition)
    const ratings = loadRatings()
    const competitionRatings = ratings.ratings
      .filter((r) => r.competitionId === competition.id)
      .map((r) => ({
        ...r,
        scores: normalizeRatingScores(r, criteria),
      }))

    return NextResponse.json({
      ratings: competitionRatings,
      criteria,
    })
  } catch (error) {
    console.error('Error fetching ratings:', error)
    return NextResponse.json({ error: 'Error при загрузке оценок' }, { status: 500 })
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

    const competition = resolveCompetition(params.id)
    if (!competition) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const userId = session.user.email
    if (!userId) {
      return NextResponse.json({ error: 'Не удалось определить пользователя' }, { status: 400 })
    }

    const criteria = getCompetitionRatingCriteria(competition)
    const body = (await request.json()) as Record<string, unknown>

    let scores: Record<string, number> | null = null
    if (body.scores && typeof body.scores === 'object' && !Array.isArray(body.scores)) {
      scores = body.scores as Record<string, number>
    } else {
      scores = parseLegacyBody(body)
    }

    if (!scores) {
      return NextResponse.json({ error: 'Не переданы оценки' }, { status: 400 })
    }

    for (const criterion of criteria) {
      const value = scores[criterion.id]
      if (typeof value !== 'number' || value <= 0 || value > 100) {
        return NextResponse.json(
          { error: `Поставьте оценку по пункту «${criterion.label}»` },
          { status: 400 },
        )
      }
    }

    const extraKeys = Object.keys(scores).filter(
      (id) => !criteria.some((c) => c.id === id),
    )
    if (extraKeys.length > 0) {
      return NextResponse.json({ error: 'Переданы неизвестные пункты оценки' }, { status: 400 })
    }

    const comment = body.comment
    if (comment !== undefined && typeof comment !== 'string') {
      return NextResponse.json({ error: 'Комментарий должен быть строкой' }, { status: 400 })
    }

    const ratings = loadRatings()
    const existingRating = ratings.ratings.find(
      (r) => r.competitionId === competition.id && r.userId === userId,
    )

    if (existingRating) {
      return NextResponse.json(
        { error: 'Вы уже оценили это соревнование. Изменение оценки невозможно.' },
        { status: 400 },
      )
    }

    const normalizedScores = Object.fromEntries(
      criteria.map((c) => [c.id, scores![c.id]]),
    )

    const newRating: CompetitionRating = {
      id: `rating-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      competitionId: competition.id,
      userId,
      scores: normalizedScores,
      comment: typeof comment === 'string' ? comment.trim() || undefined : undefined,
      createdAt: new Date().toISOString(),
    }

    ratings.ratings.push(newRating)
    saveRatings(ratings)

    return NextResponse.json({
      rating: newRating,
      message: 'Оценка сохранена',
    })
  } catch (error) {
    console.error('Error saving rating:', error)
    return NextResponse.json({ error: 'Error при сохранении оценки' }, { status: 500 })
  }
}
