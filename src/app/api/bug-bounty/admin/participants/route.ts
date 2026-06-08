import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { BugBountyReportStatus } from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import {
  reportScopeWhere,
  resolveAdminListingDataScope,
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'

export const dynamic = 'force-dynamic'

/**
 * Все зарегистрированные участники bug bounty (без паролей).
 *
 * Видимость зависит от scope:
 * - root: все участники, если нет `productId` в query; иначе — как у product (панель /admin/bug-bounty/[slug]).
 * - product: только участники, имеющие хотя бы один membership в этом продукте; статистика — в продукте.
 * - season: только участники с membership в этом сезоне; статистика — в сезоне.
 *
 * GET /api/bug-bounty/admin/participants?limit=500&seasonId=...
 * (seasonId — необязательный фильтр; для root и product позволяет смотреть среди конкретного сезона)
 */
export async function GET(request: NextRequest) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const authScope = resolved.scope

  const dataScopeRes = await resolveAdminListingDataScope(request, authScope)
  if (!dataScopeRes.ok) {
    return NextResponse.json(dataScopeRes.body, { status: dataScopeRes.status })
  }
  const dataScope = dataScopeRes.dataScope

  const limitRaw = request.nextUrl.searchParams.get('limit')
  const limit = Math.min(2000, Math.max(1, Number.parseInt(limitRaw ?? '500', 10) || 500))
  const seasonIdQ = request.nextUrl.searchParams.get('seasonId')?.trim() || undefined

  // Применяем dataScope: для product/season фильтруем участников по membership.
  let participantWhere: Prisma.BugBountyParticipantWhereInput | undefined

  if (dataScope.kind === 'product') {
    participantWhere = {
      memberships: {
        some: { season: { productId: dataScope.productId } },
      },
    }
  } else if (dataScope.kind === 'season') {
    participantWhere = {
      memberships: { some: { seasonId: dataScope.seasonId } },
    }
  }

  if (seasonIdQ) {
    if (!scopeAllows(authScope, {})) {
      // unreachable; scopeAllows({}) === true
    }
    if (authScope.kind === 'season' && seasonIdQ !== authScope.seasonId) {
      return NextResponse.json({ error: 'Нет доступа к сезону' }, { status: 403 })
    }
    if (dataScope.kind === 'product') {
      const season = await prisma.bugBountySeason.findUnique({
        where: { id: seasonIdQ },
        select: { productId: true },
      })
      if (!season || season.productId !== dataScope.productId) {
        return NextResponse.json({ error: 'Нет доступа к сезону' }, { status: 403 })
      }
    }
    participantWhere = {
      ...(participantWhere ?? {}),
      memberships: { some: { seasonId: seasonIdQ } },
    }
  }

  const rows = await prisma.bugBountyParticipant.findMany({
    where: participantWhere,
    select: {
      id: true,
      email: true,
      displayName: true,
      phone: true,
      participantKey: true,
      createdAt: true,
      updatedAt: true,
      passwordHash: true,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  const participantIds = rows.map((p) => p.id)
  type ReportStats = { total: number; onFinal: number; accepted: number }
  const statsByParticipant = new Map<string, ReportStats>()

  // Статистика репортов считается в рамках scope (не глобально),
  // плюс при явном seasonId — в этом сезоне.
  const statsWhere: Prisma.BugBountyReportWhereInput = { ...reportScopeWhere(dataScope) }
  if (seasonIdQ) statsWhere.seasonId = seasonIdQ
  if (participantIds.length > 0) {
    statsWhere.participantId = { in: participantIds }
    const grouped = await prisma.bugBountyReport.groupBy({
      by: ['participantId', 'status'],
      where: statsWhere,
      _count: { _all: true },
    })
    for (const g of grouped) {
      const cur = statsByParticipant.get(g.participantId) ?? {
        total: 0,
        onFinal: 0,
        accepted: 0,
      }
      const n = g._count._all
      cur.total += n
      if (g.status === BugBountyReportStatus.QA_ACCEPTED) cur.onFinal = n
      if (g.status === BugBountyReportStatus.ACCEPTED) cur.accepted = n
      statsByParticipant.set(g.participantId, cur)
    }
  }

  return NextResponse.json({
    participants: rows.map((p) => {
      const s = statsByParticipant.get(p.id) ?? { total: 0, onFinal: 0, accepted: 0 }
      return {
        id: p.id,
        email: p.email,
        displayName: p.displayName,
        phone: p.phone,
        participantKey: p.participantKey,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        hasPassword: p.passwordHash != null && p.passwordHash.length > 0,
        reportsTotal: s.total,
        reportsOnFinal: s.onFinal,
        reportsAccepted: s.accepted,
      }
    }),
  })
}
