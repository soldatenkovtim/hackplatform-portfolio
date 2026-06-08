import { NextRequest, NextResponse } from 'next/server'
import {
  describeScope,
  getBugBountyAdminToken,
  resolveBugBountyAdminScope,
} from '@/shared/lib/bug-bounty/admin-auth'
import { prisma } from '@/shared/lib/db'


export const dynamic = 'force-dynamic'

/**
 * Возвращает состояние админ-сессии и, если она есть, — её scope.
 * UI использует это, чтобы понять, какие вкладки рисовать (продукты/сезоны/лиды только для root).
 */
export async function GET(request: NextRequest) {
  if (!getBugBountyAdminToken()) {
    return NextResponse.json({ ok: false, configured: false })
  }

  const resolved = await resolveBugBountyAdminScope(request, { allowPendingTotpSetup: true })
  if (!resolved.ok) {
    return NextResponse.json({ ok: false, configured: true })
  }

  const scope = describeScope(resolved.scope)

  // Для удобства UI сразу подгружаем slug-и продукта/сезона, если scope не root —
  // тогда панели не нужно делать дополнительный round-trip.
  let productSlug: string | null = null
  let seasonSlug: string | null = null
  let productName: string | null = null
  let seasonName: string | null = null

  if (scope.kind === 'product' && scope.productId) {
    const p = await prisma.bugBountyProduct.findUnique({
      where: { id: scope.productId },
      select: { slug: true, name: true },
    })
    productSlug = p?.slug ?? null
    productName = p?.name ?? null
  } else if (scope.kind === 'season' && scope.productId && scope.seasonId) {
    const s = await prisma.bugBountySeason.findUnique({
      where: { id: scope.seasonId },
      select: { slug: true, name: true, product: { select: { slug: true, name: true } } },
    })
    productSlug = s?.product.slug ?? null
    productName = s?.product.name ?? null
    seasonSlug = s?.slug ?? null
    seasonName = s?.name ?? null
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    scope,
    totpAccess: resolved.totpAccess,
    productSlug,
    seasonSlug,
    productName,
    seasonName,
  })
}
