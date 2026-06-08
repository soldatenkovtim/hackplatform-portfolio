import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Competition } from '@/entities/competition/types'
import { pickCompetitionSlugFields } from '@/entities/competition/lib/competition-slug'
import { syncRatingFromCompetitionCriteria } from '@/shared/lib/rating-categories-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'
import path from 'path'

const DATA_FILE = dataPath('competitions.json')

// Проверяем доступность fs
const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

// Создаем директорию, если её нет
if (isFsAvailable) {
  const dataDir = path.dirname(DATA_FILE)
  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true })
    } catch (error) {
      console.warn('Could not create data directory:', error)
    }
  }
}

// In-memory fallback
let inMemoryCompetitions: Competition[] | null = null

function loadCompetitions(): Competition[] {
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
    fs.writeFileSync(DATA_FILE, JSON.stringify(competitions, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving competitions:', error)
    inMemoryCompetitions = competitions
  }
}

// GET - получить все соревнования
export async function GET() {
  const competitions = loadCompetitions()
  return NextResponse.json(competitions)
}

// POST - создать новое соревнование
export async function POST(request: NextRequest) {
  // Проверяем права администратора
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const body = await request.json()
    const competitions = loadCompetitions()

    const slugFields = pickCompetitionSlugFields(competitions, body)
    if (slugFields.error) {
      return NextResponse.json({ error: slugFields.error }, { status: 400 })
    }

    // Создаем новое соревнование
    const newCompetition: Competition = {
      id: `comp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: body.title || 'Черновик',
      leaderboardBadgeLabel: body.leaderboardBadgeLabel,
      description: body.description || '',
      shortDescription: body.shortDescription || body.description?.substring(0, 150) || '',
      status: body.status || 'upcoming',
      theme: body.theme || 'ML',
      level: body.level || 'intermediate',
      startDate: body.startDate || new Date().toISOString().split('T')[0],
      endDate: body.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      organizer: body.organizer || '',
      prize: body.prize,
      participantsCount: 0,
      datasetUrl: body.datasetUrl,
      datasetId: body.datasetId,
      rules: body.rules,
      imageUrl: body.imageUrl ?? body.heroMobileImageUrl,
      heroMobileImageUrl: body.heroMobileImageUrl,
      heroDesktopImageUrl: body.heroDesktopImageUrl,
      featuredCardImageUrl: body.featuredCardImageUrl,
      homepageMobileImageUrl: body.homepageMobileImageUrl,
      homepageDesktopImageUrl: body.homepageDesktopImageUrl,
      profileMobileImageUrl: body.profileMobileImageUrl,
      profileDesktopImageUrl: body.profileDesktopImageUrl,
      imageAdjustments: body.imageAdjustments,
      previewToken: body.previewToken,
      iconUrl: body.iconUrl,
      vacancies: body.vacancies || [],
      isHiring: body.isHiring || false,
      category: body.category,
      slug: slugFields.slug,
      showOnHomepage: slugFields.showOnHomepage,
      rulesSections: body.rulesSections,
      competitionType: body.competitionType || undefined,
      credentialActionUrl: body.credentialActionUrl || undefined,
      scoringMode: body.scoringMode || 'score',
      registrationCriteria: body.registrationCriteria,
      ratingCriteria: body.ratingCriteria,
      tags: body.tags ?? [],
    }

    competitions.push(newCompetition)
    saveCompetitions(competitions)

    if (newCompetition.scoringMode === 'profit_loss') {
      syncRatingFromCompetitionCriteria(newCompetition.id, newCompetition.registrationCriteria)
    }

    return NextResponse.json(newCompetition, { status: 201 })
  } catch (error) {
    console.error('Error creating competition:', error)
    return NextResponse.json(
      { error: 'Error при создании соревнования' },
      { status: 500 }
    )
  }
}
