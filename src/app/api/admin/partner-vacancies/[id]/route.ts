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

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const { id } = await context.params
    const body = (await request.json()) as PartnerVacancyWriteInput
    const validationError = validatePartnerVacancyInput(body)
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 })
    }

    const row = await prisma.partnerVacancy.update({
      where: { id },
      data: partnerVacancyToPrismaData(body),
    })

    return NextResponse.json({ vacancy: partnerVacancyRowToAdminDto(row) })
  } catch (error) {
    console.error('admin partner-vacancies PATCH:', error)
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: string }).code)
        : ''
    if (code === 'P2025') {
      return NextResponse.json({ error: 'Вакансия не найдена' }, { status: 404 })
    }
    if (code === 'P2002') {
      return NextResponse.json(
        { error: 'Вакансия с таким slug уже есть у этого партнёра' },
        { status: 409 },
      )
    }
    return NextResponse.json(
      { error: 'Не удалось обновить вакансию' },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const { id } = await context.params
    await prisma.partnerVacancy.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('admin partner-vacancies DELETE:', error)
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: string }).code)
        : ''
    if (code === 'P2025') {
      return NextResponse.json({ error: 'Вакансия не найдена' }, { status: 404 })
    }
    return NextResponse.json(
      { error: 'Не удалось удалить вакансию' },
      { status: 500 },
    )
  }
}
