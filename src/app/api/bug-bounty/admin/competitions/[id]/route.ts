import { NextRequest, NextResponse } from 'next/server'
import { pickCompetitionSlugFields } from '@/entities/competition/lib/competition-slug'
import {
  sanitizeRatingCriteria,
  validateRatingCriteria,
} from '@/entities/competition/lib/rating-criteria'
import { applyExclusivePlacements } from '@/shared/lib/competition-placements'
import {
  loadCompetitions,
  markManualAlgoDeleted,
  saveCompetitions,
} from '@/shared/lib/competition-storage'
import { MANUAL_ALGO_TRADING_ID } from '@/entities/competition/model/manual-algo-trading'
import {
  canDesignerEditCompetition,
  pickDesignerCompetitionPatch,
} from '@/shared/lib/competition-design-workflow'
import {
  verifyCompetitionDesigner,
  verifyCompetitionRootAdmin,
} from '@/shared/lib/bug-bounty/competition-admin-auth'
import { syncRatingFromCompetitionCriteria } from '@/shared/lib/rating-categories-storage'

export const dynamic = 'force-dynamic'

const IMAGE_FIELD_KEYS = new Set([
  'heroMobileImageUrl',
  'heroDesktopImageUrl',
  'imageUrl',
  'featuredCardImageUrl',
  'homepageMobileImageUrl',
  'homepageDesktopImageUrl',
  'profileMobileImageUrl',
  'profileDesktopImageUrl',
  'iconUrl',
  'imageAdjustments',
])

function stripImageFields(body: Record<string, unknown>): Record<string, unknown> {
  const next = { ...body }
  for (const key of IMAGE_FIELD_KEYS) {
    delete next[key]
  }
  return next
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  let auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    auth = await verifyCompetitionDesigner(request)
  }
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  try {
    let body = (await request.json()) as Record<string, unknown>
    delete body.participantsCount
    delete body.createdAt
    const competitions = loadCompetitions()
    const index = competitions.findIndex((c) => c.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const current = competitions[index]

    if (auth.role === 'designer') {
      const designerId = auth.resolved.adminId!
      if (!canDesignerEditCompetition(current, designerId)) {
        return NextResponse.json(
          { error: 'Соревнование не назначено вам или уже передано админу' },
          { status: 403 },
        )
      }
      const returnToAdmin = body.designWorkflow === 'designer_done'
      body = pickDesignerCompetitionPatch(body, { returnToAdmin }) as Record<string, unknown>
      if (returnToAdmin) {
        body.designerSubmittedAt = new Date().toISOString()
      } else {
        delete body.designWorkflow
        delete body.designerSubmittedAt
      }
    } else if (current.designWorkflow === 'with_designer') {
      body = stripImageFields(body)
    }

    const slugFields = pickCompetitionSlugFields(
      competitions,
      body,
      params.id,
      current,
    )
    if (slugFields.error) {
      return NextResponse.json({ error: slugFields.error }, { status: 400 })
    }

    if (body.ratingCriteria !== undefined) {
      const criteriaError = validateRatingCriteria(body.ratingCriteria as Parameters<typeof validateRatingCriteria>[0])
      if (criteriaError) {
        return NextResponse.json({ error: criteriaError }, { status: 400 })
      }
      body.ratingCriteria = sanitizeRatingCriteria(body.ratingCriteria as Parameters<typeof sanitizeRatingCriteria>[0])
    }

    const category =
      body.category === 'featured'
        ? 'featured'
        : ((body.category as typeof current.category | undefined) ?? current.category)
    const showOnHomepage =
      body.showOnHomepage !== undefined
        ? Boolean(body.showOnHomepage)
        : Boolean(current.showOnHomepage)

    let list = applyExclusivePlacements(competitions, params.id, {
      featured: category === 'featured',
      showOnHomepage,
    })

    const idx = list.findIndex((c) => c.id === params.id)
    list[idx] = {
      ...list[idx],
      ...body,
      id: params.id,
      category,
      slug: slugFields.slug,
      showOnHomepage,
      updatedAt: new Date().toISOString(),
    }
    if (list[idx].status === 'open') {
      list[idx].previewToken = undefined
    }
    saveCompetitions(list)

    const saved = list[idx]
    if (saved.scoringMode === 'profit_loss') {
      syncRatingFromCompetitionCriteria(saved.id, saved.registrationCriteria)
    }

    return NextResponse.json(saved)
  } catch (error) {
    console.error('[bug-bounty/admin/competitions PUT]', error)
    return NextResponse.json({ error: 'Error при обновлении соревнования' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  try {
    const competitions = loadCompetitions()
    const index = competitions.findIndex((c) => c.id === params.id)

    if (index === -1) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    competitions.splice(index, 1)
    saveCompetitions(competitions)

    if (params.id === MANUAL_ALGO_TRADING_ID) {
      markManualAlgoDeleted()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[bug-bounty/admin/competitions DELETE]', error)
    return NextResponse.json({ error: 'Error при удалении соревнования' }, { status: 500 })
  }
}
