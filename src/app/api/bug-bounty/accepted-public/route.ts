import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { parseBugBountyAttachmentsJson } from '@/shared/lib/bug-bounty/report-attachments-constants'
import {
  bugBountyLeaderboardScoredWhere,
  bugBountyParticipantStatusLabel,
} from '@/shared/lib/bug-bounty/report-status'
import { resolveProductAndActiveSeason } from '@/shared/lib/bug-bounty/products'



export const dynamic = 'force-dynamic'
function acceptedAtMs(reviewedAt: Date | null, createdAt: Date): number {
  return (reviewedAt ?? createdAt).getTime()
}

/**
 * Публичная лента принятых репортов активного сезона указанного продукта.
 * Не отдаёт почту, телефон, participantKey и прочие чувствительные поля.
 *
 * GET /api/bug-bounty/accepted-public?limit=5&productSlug=core-platform
 * limit по умолчанию 200, максимум 500.
 */
export async function GET(request: NextRequest) {
  const rawLimit = request.nextUrl.searchParams.get('limit')
  let limit = rawLimit === null ? 200 : Number.parseInt(rawLimit, 10)
  if (!Number.isFinite(limit) || limit < 1) limit = 200
  limit = Math.min(500, Math.max(1, Math.floor(limit)))

  const productSlug = request.nextUrl.searchParams.get('productSlug')?.trim() ?? ''
  const product = await resolveProductAndActiveSeason(productSlug)
  if (!product.ok) {
    if (product.reason === 'PRODUCT_NOT_FOUND') {
      return NextResponse.json({ error: 'Неизвестный продукт' }, { status: 404 })
    }
    return NextResponse.json({ items: [], total: 0 })
  }

  const where = {
    seasonId: product.season.id,
    ...bugBountyLeaderboardScoredWhere(),
  }

  const [reports, total] = await Promise.all([
    prisma.bugBountyReport.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        reviewedAt: true,
        createdAt: true,
        attachments: true,
        participant: { select: { displayName: true } },
      },
    }),
    prisma.bugBountyReport.count({ where }),
  ])

  const sorted = [...reports].sort(
    (a, b) => acceptedAtMs(b.reviewedAt, b.createdAt) - acceptedAtMs(a.reviewedAt, a.createdAt),
  )

  const sliced = sorted.slice(0, limit)

  const items = sliced.map((r) => {
    const attachments = parseBugBountyAttachmentsJson(r.attachments)
    return {
      id: r.id,
      displayName: r.participant.displayName,
      title: r.title,
      description: r.description,
      status: r.status,
      statusLabel: bugBountyParticipantStatusLabel(r.status),
      createdAt: r.createdAt.toISOString(),
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      acceptedAt: new Date(acceptedAtMs(r.reviewedAt, r.createdAt)).toISOString(),
      attachments: attachments.map((a) => ({
        id: a.id,
        mime: a.mime,
        kind: a.kind,
        name: a.name,
      })),
    }
  })

  return NextResponse.json({ items, total })
}
