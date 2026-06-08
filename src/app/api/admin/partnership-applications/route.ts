import { NextRequest, NextResponse } from 'next/server'
import { requireRootAdmin } from '@/lib/require-root-admin'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const { searchParams } = new URL(request.url)
    const limit = Math.min(
      Math.max(parseInt(searchParams.get('limit') ?? '500', 10) || 500, 1),
      5000,
    )

    const rows = await prisma.partnershipApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return NextResponse.json({
      applications: rows.map((r) => ({
        id: r.id,
        fullName: r.fullName,
        email: r.email,
        phone: r.phone,
        company: r.company,
        description: r.description,
        source: r.source,
        createdAt: r.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error('admin partnership-applications GET:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить заявки' },
      { status: 500 },
    )
  }
}
