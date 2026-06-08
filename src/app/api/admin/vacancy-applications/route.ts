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

    const rows = await prisma.vacancyApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        vacancyId: true,
        vacancyTitle: true,
        sourceType: true,
        sourceId: true,
        sourceName: true,
        software: true,
        programs: true,
        experience: true,
        tenure: true,
        education: true,
        portfolioLink: true,
        coverLetter: true,
        resumeFileName: true,
        resumeMime: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      applications: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        hasResume: Boolean(r.resumeFileName),
      })),
    })
  } catch (error) {
    console.error('admin vacancy-applications GET:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить отклики' },
      { status: 500 },
    )
  }
}
