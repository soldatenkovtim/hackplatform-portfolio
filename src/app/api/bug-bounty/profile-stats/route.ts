import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/shared/lib/db'

export const dynamic = 'force-dynamic'

type ProductStat = {
  reportsSent: number
  reportsAccepted: number
  isParticipant: boolean
}

/** Статистика репортов текущего пользователя для профиля. */
export async function GET() {
  try {
    const session = await getSession()
    if (!session?.user) {
      return NextResponse.json({ reportsSent: 0, reportsAccepted: 0, isParticipant: false, productStats: {} })
    }

    const userId = (session.user as any).id || session.user.email
    if (!userId) {
      return NextResponse.json({ reportsSent: 0, reportsAccepted: 0, isParticipant: false, productStats: {} })
    }

    const participant = await prisma.bugBountyParticipant.findFirst({
      where: {
        OR: [
          { userId },
          ...(session.user.email ? [{ email: session.user.email.toLowerCase() }] : []),
        ],
      },
      select: { id: true },
    })

    if (!participant) {
      return NextResponse.json({ reportsSent: 0, reportsAccepted: 0, isParticipant: false, productStats: {} })
    }

    const [memberships, reportsSentByProduct, reportsAcceptedByProduct] = await Promise.all([
      prisma.bugBountyMembership.findMany({
        where: { participantId: participant.id },
        select: {
          season: {
            select: {
              product: {
                select: { id: true, slug: true },
              },
            },
          },
        },
      }),
      prisma.bugBountyReport.groupBy({
        by: ['productId'],
        where: { participantId: participant.id },
        _count: { _all: true },
      }),
      prisma.bugBountyReport.groupBy({
        by: ['productId'],
        where: { participantId: participant.id, status: 'ACCEPTED' },
        _count: { _all: true },
      }),
    ])

    const productIds = new Set<string>()
    for (const row of reportsSentByProduct) {
      productIds.add(row.productId)
    }
    for (const row of reportsAcceptedByProduct) {
      productIds.add(row.productId)
    }
    for (const m of memberships) {
      productIds.add(m.season.product.id)
    }

    const products = productIds.size
      ? await prisma.bugBountyProduct.findMany({
          where: { id: { in: [...productIds] } },
          select: { id: true, slug: true },
        })
      : []
    const productSlugById = new Map(products.map((p) => [p.id, p.slug.trim().toLowerCase()]))

    const productStats: Record<string, ProductStat> = {}
    const ensureProduct = (slug: string): ProductStat => {
      const key = slug.trim().toLowerCase()
      if (!productStats[key]) {
        productStats[key] = { reportsSent: 0, reportsAccepted: 0, isParticipant: false }
      }
      return productStats[key]
    }

    for (const row of reportsSentByProduct) {
      const slug = productSlugById.get(row.productId)
      if (!slug) continue
      ensureProduct(slug).reportsSent = row._count._all
    }
    for (const row of reportsAcceptedByProduct) {
      const slug = productSlugById.get(row.productId)
      if (!slug) continue
      ensureProduct(slug).reportsAccepted = row._count._all
    }
    for (const m of memberships) {
      ensureProduct(m.season.product.slug).isParticipant = true
    }

    const reportsSent = Object.values(productStats).reduce((sum, s) => sum + s.reportsSent, 0)
    const reportsAccepted = Object.values(productStats).reduce((sum, s) => sum + s.reportsAccepted, 0)
    const isParticipant = Object.values(productStats).some((s) => s.isParticipant)

    return NextResponse.json({ reportsSent, reportsAccepted, isParticipant, productStats })
  } catch (error) {
    console.error('[bug-bounty/profile-stats]', error)
    return NextResponse.json({ reportsSent: 0, reportsAccepted: 0, isParticipant: false, productStats: {} })
  }
}
