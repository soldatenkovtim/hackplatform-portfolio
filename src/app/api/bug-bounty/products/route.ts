import { NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/bug-bounty/products
 * Returns all bug bounty products for public display (rating filter badges).
 */
export async function GET() {
  try {
    const products = await prisma.bugBountyProduct.findMany({
      select: { slug: true, name: true },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({ products })
  } catch (e) {
    console.error('[bug-bounty/products]', e)
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
  }
}
