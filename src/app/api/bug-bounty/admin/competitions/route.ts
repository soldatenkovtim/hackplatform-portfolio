import { NextRequest, NextResponse } from 'next/server'
import type { Competition } from '@/entities/competition/types'
import { verifyCompetitionRootAdmin } from '@/shared/lib/bug-bounty/competition-admin-auth'
import { pickCompetitionSlugFields } from '@/entities/competition/lib/competition-slug'
import {
  sanitizeRatingCriteria,
  validateRatingCriteria,
} from '@/entities/competition/lib/rating-criteria'
import { applyExclusivePlacements } from '@/shared/lib/competition-placements'
import {
  createCompetitionId,
  ensureManualAlgoInStorage,
  loadCompetitions,
  saveCompetitions,
} from '@/shared/lib/competition-storage'
import { syncRatingFromCompetitionCriteria } from '@/shared/lib/rating-categories-storage'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }
  return NextResponse.json(ensureManualAlgoInStorage())
}

export async function POST(request: NextRequest) {
  const auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  try {
    const body = await request.json()
    const competitions = loadCompetitions()

    const slugFields = pickCompetitionSlugFields(competitions, body)
    if (slugFields.error) {
      return NextResponse.json({ error: slugFields.error }, { status: 400 })
    }

    let ratingCriteria = body.ratingCriteria
    if (ratingCriteria !== undefined) {
      const criteriaError = validateRatingCriteria(ratingCriteria)
      if (criteriaError) {
        return NextResponse.json({ error: criteriaError }, { status: 400 })
      }
      ratingCriteria = sanitizeRatingCriteria(ratingCriteria)
    }

    const newId = createCompetitionId()
    const category =
      body.category === 'featured' ? 'featured' : (body.category || 'product')
    const showOnHomepage = Boolean(slugFields.showOnHomepage)

    let list = applyExclusivePlacements(competitions, newId, {
      featured: category === 'featured',
      showOnHomepage,
    })

    const newCompetition: Competition = {
      id: newId,
      title: body.title || 'Черновик',
      leaderboardBadgeLabel: body.leaderboardBadgeLabel,
      description: body.description || '',
      shortDescription: body.shortDescription || body.description?.substring(0, 150) || '',
      status: body.status || 'upcoming',
      theme: body.theme || 'ML',
      level: body.level || 'intermediate',
      startDate: body.startDate || new Date().toISOString().split('T')[0],
      endDate:
        body.endDate ||
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      organizer: body.organizer || '',
      prize: body.prize,
      participantsCount: 0,
      datasetUrl: body.datasetUrl,
      datasetId: body.datasetId,
      rules: body.rules,
      rulesSections: body.rulesSections,
      competitionType: body.competitionType || undefined,
      credentialActionUrl: body.credentialActionUrl || undefined,
      scoringMode: body.scoringMode || 'score',
      registrationCriteria: body.registrationCriteria,
      ratingCriteria,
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
      category,
      slug: slugFields.slug,
      showOnHomepage,
      tags: body.tags ?? [],
      createdAt: new Date().toISOString(),
    }

    list.push(newCompetition)
    saveCompetitions(list)

    if (newCompetition.scoringMode === 'profit_loss') {
      syncRatingFromCompetitionCriteria(newCompetition.id, newCompetition.registrationCriteria)
    }

    return NextResponse.json(newCompetition, { status: 201 })
  } catch (error) {
    console.error('[bug-bounty/admin/competitions POST]', error)
    return NextResponse.json({ error: 'Error при создании соревнования' }, { status: 500 })
  }
}
