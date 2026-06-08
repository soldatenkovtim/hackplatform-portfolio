import { NextRequest, NextResponse } from 'next/server'
import { findCompetitionBySlugOrId } from '@/entities/competition/lib/competition-slug'
import { canAccessCompetitionPreview } from '@/shared/lib/competition-preview'
import { loadCompetitions } from '@/shared/lib/competition-storage'

export const dynamic = 'force-dynamic'
const PREVIEW_COMPETITION_ID_COOKIE = 'competition_preview_id'
const PREVIEW_COMPETITION_TOKEN_COOKIE = 'competition_preview_token'

/** Публичное получение одного соревнования (в т.ч. preview по токену). */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const competitions = loadCompetitions()
    const competition = findCompetitionBySlugOrId(competitions, params.id)

    if (!competition) {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    const queryPreviewToken = request.nextUrl.searchParams.get('preview')
    const cookiePreviewToken = request.cookies.get(PREVIEW_COMPETITION_TOKEN_COOKIE)?.value ?? null
    const cookiePreviewId = request.cookies.get(PREVIEW_COMPETITION_ID_COOKIE)?.value ?? null
    const previewToken =
      queryPreviewToken ??
      (cookiePreviewId && cookiePreviewId === competition.id ? cookiePreviewToken : null)

    if (competition.status === 'preview') {
      if (!canAccessCompetitionPreview(competition, previewToken)) {
        return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
      }

      const response = NextResponse.json({ ...competition, isPreview: true })
      if (queryPreviewToken) {
        response.cookies.set(PREVIEW_COMPETITION_ID_COOKIE, competition.id, {
          path: '/',
          sameSite: 'lax',
          maxAge: 60 * 60 * 8,
        })
        response.cookies.set(PREVIEW_COMPETITION_TOKEN_COOKIE, queryPreviewToken, {
          path: '/',
          sameSite: 'lax',
          maxAge: 60 * 60 * 8,
        })
      }
      return response
    }

    if (competition.status === 'draft') {
      return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
    }

    return NextResponse.json(competition)
  } catch (error) {
    console.error('[competitions GET id]', error)
    return NextResponse.json({ error: 'Error при загрузке соревнования' }, { status: 500 })
  }
}
