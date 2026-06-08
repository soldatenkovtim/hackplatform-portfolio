import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'
import { resolveProductAndActiveSeason } from '@/shared/lib/bug-bounty/products'


export const dynamic = 'force-dynamic'

/**
 * Лента принятых багов других участников активного сезона (title, description, дата, автор; без вложений и служебных полей).
 * Нужна авторизация участника (participantKey).
 *
 * GET /api/bug-bounty/community-feed?participantKey=...&productSlug=core-platform&limit=80
 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('participantKey')?.trim() ?? ''
  if (!isParticipantKey(key)) {
    return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
  }

  const productSlug = request.nextUrl.searchParams.get('productSlug')?.trim() ?? ''
  const rawLimit = request.nextUrl.searchParams.get('limit')
  let limit = rawLimit === null ? 80 : Number.parseInt(rawLimit, 10)
  if (!Number.isFinite(limit) || limit < 1) limit = 80
  limit = Math.min(200, Math.max(1, Math.floor(limit)))

  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { participantKey: key },
    select: { id: true },
  })

  if (!participant) {
    return NextResponse.json({ error: 'Сначала пройдите регистрацию' }, { status: 403 })
  }

  const resolved = await resolveProductAndActiveSeason(productSlug)
  if (!resolved.ok) {
    return NextResponse.json({ items: [], productName: null })
  }

  const { product, season } = resolved

  const reports = await prisma.bugBountyReport.findMany({
    where: {
      seasonId: season.id,
      ...bugBountyLeaderboardScoredWhere(),
      participantId: { not: participant.id },
    },
    select: {
      id: true,
      title: true,
      description: true,
      createdAt: true,
      participant: { select: { displayName: true } },
    },
    orderBy: [{ reviewedAt: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  })

  return NextResponse.json({
    productName: product.name,
    items: reports.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      createdAt: r.createdAt.toISOString(),
      reporterDisplayName: r.participant.displayName,
    })),
  })
}
