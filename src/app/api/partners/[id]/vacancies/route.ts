import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { partnerVacancyRowToVacancy } from '@/entities/partner/lib/partner-vacancy-db'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id: partnerId } = await context.params
    if (!partnerId?.trim()) {
      return NextResponse.json({ error: 'partner id required' }, { status: 400 })
    }

    const rows = await prisma.partnerVacancy.findMany({
      where: { partnerId: partnerId.trim(), published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    })

    return NextResponse.json({
      vacancies: rows.map(partnerVacancyRowToVacancy),
    })
  } catch (error) {
    console.error('partners/[id]/vacancies GET:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить вакансии' },
      { status: 500 },
    )
  }
}
