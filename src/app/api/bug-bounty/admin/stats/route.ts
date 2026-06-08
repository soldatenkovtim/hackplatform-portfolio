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
const ZERO_STATUS: Record<BugBountyReportStatus, number> = {
  [BugBountyReportStatus.PENDING]: 0,
  [BugBountyReportStatus.QA_ACCEPTED]: 0,
  [BugBountyReportStatus.ACCEPTED]: 0,
  [BugBountyReportStatus.REJECTED]: 0,
  [BugBountyReportStatus.AWAITING_RESPONSE]: 0,
}

/**
 * Агрегаты по репортам в рамках текущего scope (только чтение).
 *
 * GET /api/bug-bounty/admin/stats?seasonId=...
 *
 * - root: глобальная сводка без `productId` в query; с `productId` — как у product (панель продукта).
 * - product: статистика по своему продукту (по всем сезонам или по конкретному, если задан seasonId).
 * - season: статистика только по своему сезону (seasonId игнорируется, если не совпадает).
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

  const seasonIdQ = request.nextUrl.searchParams.get('seasonId')?.trim() || undefined

  const reportWhere: Prisma.BugBountyReportWhereInput = { ...reportScopeWhere(dataScope) }
  if (seasonIdQ) {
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
    if (!scopeAllows(authScope, {})) {
      // unreachable
    }
    reportWhere.seasonId = seasonIdQ
  }

  // Список «своих» участников строим через membership, чтобы видеть людей даже без репортов.
  let participantWhere: Prisma.BugBountyParticipantWhereInput | undefined
  if (dataScope.kind === 'product') {
    participantWhere = {
      memberships: { some: { season: { productId: dataScope.productId } } },
    }
  } else if (dataScope.kind === 'season') {
    participantWhere = { memberships: { some: { seasonId: dataScope.seasonId } } }
  }
  if (seasonIdQ) {
    participantWhere = {
      ...(participantWhere ?? {}),
      memberships: { some: { seasonId: seasonIdQ } },
    }
  }

  const [totalReports, statusGroups, createdAtRows, participantRows, reportParticipantGroups] =
    await Promise.all([
      prisma.bugBountyReport.count({ where: reportWhere }),
      prisma.bugBountyReport.groupBy({
        by: ['status'],
        where: reportWhere,
        _count: { _all: true },
      }),
      prisma.bugBountyReport.findMany({
        where: reportWhere,
        select: { createdAt: true },
      }),
      prisma.bugBountyParticipant.findMany({
        where: participantWhere,
        select: { id: true, displayName: true, email: true },
        orderBy: { displayName: 'asc' },
      }),
      prisma.bugBountyReport.groupBy({
        by: ['participantId', 'status'],
        where: reportWhere,
        _count: { _all: true },
      }),
    ])

  const currentByStatus = { ...ZERO_STATUS }
  for (const g of statusGroups) {
    currentByStatus[g.status as BugBountyReportStatus] = g._count._all
  }

  const byDayMap = new Map<string, number>()
  for (const r of createdAtRows) {
    const day = r.createdAt.toISOString().slice(0, 10)
    byDayMap.set(day, (byDayMap.get(day) ?? 0) + 1)
  }
  const reportsByDay = [...byDayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }))

  const countsByParticipant = new Map<
    string,
    {
      pending: number
      onFinal: number
      accepted: number
      rejected: number
      awaitingResponse: number
    }
  >()
  for (const p of participantRows) {
    countsByParticipant.set(p.id, {
      pending: 0,
      onFinal: 0,
      accepted: 0,
      rejected: 0,
      awaitingResponse: 0,
    })
  }
  for (const g of reportParticipantGroups) {
    const cur = countsByParticipant.get(g.participantId)
    if (!cur) continue
    const n = g._count._all
    if (g.status === BugBountyReportStatus.PENDING) cur.pending = n
    else if (g.status === BugBountyReportStatus.QA_ACCEPTED) cur.onFinal = n
    else if (g.status === BugBountyReportStatus.ACCEPTED) cur.accepted = n
    else if (g.status === BugBountyReportStatus.REJECTED) cur.rejected = n
    else if (g.status === BugBountyReportStatus.AWAITING_RESPONSE) cur.awaitingResponse = n
  }

  const participants = participantRows.map((p) => {
    const c = countsByParticipant.get(p.id) ?? {
      pending: 0,
      onFinal: 0,
      accepted: 0,
      rejected: 0,
      awaitingResponse: 0,
    }
    const total =
      c.pending + c.onFinal + c.accepted + c.rejected + c.awaitingResponse
    const awaiting = c.pending + c.onFinal + c.awaitingResponse
    return {
      id: p.id,
      displayName: p.displayName,
      email: p.email,
      pending: c.pending,
      onFinal: c.onFinal,
      accepted: c.accepted,
      rejected: c.rejected,
      awaiting,
      total,
    }
  })

  return NextResponse.json({
    totalReports,
    currentByStatus: {
      pending: currentByStatus[BugBountyReportStatus.PENDING],
      onFinal: currentByStatus[BugBountyReportStatus.QA_ACCEPTED],
      accepted: currentByStatus[BugBountyReportStatus.ACCEPTED],
      rejected: currentByStatus[BugBountyReportStatus.REJECTED],
      awaitingResponse: currentByStatus[BugBountyReportStatus.AWAITING_RESPONSE],
    },
    reportsByDay,
    participants,
  })
}
