import { NextRequest, NextResponse } from 'next/server'
import { requireRootAdmin } from '@/lib/require-root-admin'
import { prisma } from '@/lib/prisma'
import {
  partnerVacancyRowToAdminDto,
  partnerVacancyToPrismaData,
  validatePartnerVacancyInput,
  type PartnerVacancyWriteInput,
} from '@/entities/partner/lib/partner-vacancy-db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const partnerId = request.nextUrl.searchParams.get('partnerId')?.trim()

    const rows = await prisma.partnerVacancy.findMany({
      where: partnerId ? { partnerId } : undefined,
      orderBy: [
        { partnerId: 'asc' },
        { sortOrder: 'asc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json({
      vacancies: rows.map(partnerVacancyRowToAdminDto),
    })
  } catch (error) {
    console.error('admin partner-vacancies GET:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить вакансии' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const body = (await request.json()) as PartnerVacancyWriteInput
    const validationError = validatePartnerVacancyInput(body)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const row = await prisma.partnerVacancy.create({
      data: partnerVacancyToPrismaData(body),
    })

    return NextResponse.json(
      { vacancy: partnerVacancyRowToAdminDto(row) },
      { status: 201 },
    )
  } catch (error) {
    console.error('admin partner-vacancies POST:', error)
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: string }).code)
        : ''
    if (code === 'P2002') {
      return NextResponse.json(
        { error: 'Вакансия с таким slug уже есть у этого партнёра' },
        { status: 409 },
      )
    }
    return NextResponse.json(
      { error: 'Не удалось создать вакансию' },
      { status: 500 },
    )
  }
}
