import { NextRequest, NextResponse } from 'next/server'
import { verifyCompetitionManager } from '@/shared/lib/bug-bounty/competition-admin-auth'
import { loadCompetitions } from '@/shared/lib/competition-storage'
import {
  isValidCompetitionSlug,
  normalizeCompetitionSlug,
  isCompetitionSlugTaken,
} from '@/entities/competition/lib/competition-slug'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const auth = await verifyCompetitionManager(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const slugRaw = request.nextUrl.searchParams.get('slug') ?? ''
  const excludeId = request.nextUrl.searchParams.get('excludeId') ?? undefined
  const slug = normalizeCompetitionSlug(slugRaw)

  if (!slug) {
    return NextResponse.json({ available: true, slug: '' })
  }

  if (!isValidCompetitionSlug(slug)) {
    return NextResponse.json({
      available: false,
      slug,
      error: 'Некорректная ссылка (латиница, цифры, дефис, 2–60 символов)',
    })
  }

  const taken = isCompetitionSlugTaken(loadCompetitions(), slug, excludeId)
  return NextResponse.json({
    available: !taken,
    slug,
    error: taken ? 'Такая ссылка уже занята' : undefined,
  })
}
