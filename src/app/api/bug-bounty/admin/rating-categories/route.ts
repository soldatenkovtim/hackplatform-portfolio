import { NextRequest, NextResponse } from 'next/server'
import { verifyCompetitionManager } from '@/shared/lib/bug-bounty/competition-admin-auth'
import {
  loadRatingCategories,
  addRatingCategory,
  updateRatingCategory,
  deleteRatingCategory,
  reorderRatingCategories,
  type RatingCategory,
} from '@/shared/lib/rating-categories-storage'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const admin = await verifyCompetitionManager(request)
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const categories = loadRatingCategories()
  return NextResponse.json({ categories })
}

export async function POST(request: NextRequest) {
  const admin = await verifyCompetitionManager(request)
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const action = body.action as string

    switch (action) {
      case 'add': {
        const id = body.id as string | undefined
        const label = body.label as string | undefined
        const themes = (body.themes as string[] | undefined) ?? []
        const active = (body.active as boolean | undefined) !== false
        if (!id || !label) {
          return NextResponse.json({ error: 'id and label required' }, { status: 400 })
        }
        const existing = loadRatingCategories()
        if (existing.some((c) => c.id === id)) {
          return NextResponse.json({ error: 'Category with this id already exists' }, { status: 409 })
        }
        const categories = addRatingCategory({ id, label, themes, active })
        return NextResponse.json({ categories })
      }

      case 'update': {
        const id = body.id as string | undefined
        if (!id) {
          return NextResponse.json({ error: 'id required' }, { status: 400 })
        }
        const updates: Partial<Omit<RatingCategory, 'id'>> = {}
        if (body.label !== undefined) updates.label = body.label
        if (body.themes !== undefined) updates.themes = body.themes
        if (body.active !== undefined) updates.active = body.active
        if (body.order !== undefined) updates.order = body.order
        const categories = updateRatingCategory(id, updates)
        return NextResponse.json({ categories })
      }

      case 'delete': {
        const id = body.id as string | undefined
        if (!id) {
          return NextResponse.json({ error: 'id required' }, { status: 400 })
        }
        try {
          const categories = deleteRatingCategory(id)
          return NextResponse.json({ categories })
        } catch (e: unknown) {
          return NextResponse.json({ error: (e as Error).message }, { status: 400 })
        }
      }

      case 'reorder': {
        const orderedIds = body.orderedIds as string[] | undefined
        if (!Array.isArray(orderedIds)) {
          return NextResponse.json({ error: 'orderedIds array required' }, { status: 400 })
        }
        const categories = reorderRatingCategories(orderedIds)
        return NextResponse.json({ categories })
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
    }
  } catch (error) {
    console.error('[admin/rating-categories] error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
