import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { prisma } from '@/lib/prisma'
import { loadCompetitions } from '@/shared/lib/competition-storage'
import type { CompetitionType } from '@/entities/competition/types'

export const dynamic = 'force-dynamic'

function resolveCompetitionType(competitionId: string): CompetitionType | undefined {
  const competitions = loadCompetitions()
  const comp = competitions.find((c) => c.id === competitionId)
  return comp?.competitionType
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const competitionId = params.id

  const [credentials, waitlist] = await Promise.all([
    prisma.competitionCredential.findMany({
      where: { competitionId },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.competitionCredentialWaitlist.findMany({
      where: { competitionId },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  const total = credentials.length
  const assigned = credentials.filter((c) => c.assignedTo !== null).length
  const available = total - assigned

  return NextResponse.json({
    credentials,
    stats: { total, assigned, available, pending: waitlist.length },
    waitlist,
  })
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const competitionId = params.id
    const body = await request.json()
    const { credentials: rawCredentials } = body as {
      credentials: Array<{
        apiKey?: string
        login?: string
        password?: string
      }>
    }

    if (!Array.isArray(rawCredentials) || rawCredentials.length === 0) {
      return NextResponse.json(
        { error: 'Необходимо передать массив credentials' },
        { status: 400 },
      )
    }

    const compType = resolveCompetitionType(competitionId)
    const hasTradingCredentials = rawCredentials.some((c) => c.login || c.password)
    const hasAlgoCredentials = rawCredentials.some((c) => c.apiKey)

    const toCreate = rawCredentials
      .filter((c) => {
        if (compType === 'trading') return c.login && c.password
        return c.apiKey
      })
      .map((c) => ({
        competitionId,
        apiKey: c.apiKey ?? null,
        login: c.login ?? null,
        password: c.password ?? null,
      }))

    if (toCreate.length === 0) {
      if (compType === 'algo' && hasTradingCredentials) {
        return NextResponse.json(
          { error: 'Соревнование сохранено как Алго. Сначала сохраните тип Ручное, затем добавьте демо-аккаунты.' },
          { status: 400 },
        )
      }

      if (compType === 'trading' && hasAlgoCredentials) {
        return NextResponse.json(
          { error: 'Соревнование сохранено как Ручное. Сначала сохраните тип Алго, затем добавьте API ключи.' },
          { status: 400 },
        )
      }

      return NextResponse.json(
        { error: 'Нет валидных учётных данных для добавления' },
        { status: 400 },
      )
    }

    await prisma.competitionCredential.createMany({ data: toCreate })

    const distributed = await distributeToWaitlist(competitionId)

    const totalAfter = await prisma.competitionCredential.count({
      where: { competitionId },
    })
    const assignedAfter = await prisma.competitionCredential.count({
      where: { competitionId, assignedTo: { not: null } },
    })
    const pendingAfter = await prisma.competitionCredentialWaitlist.count({
      where: { competitionId },
    })

    return NextResponse.json({
      added: toCreate.length,
      distributed,
      stats: {
        total: totalAfter,
        assigned: assignedAfter,
        available: totalAfter - assignedAfter,
        pending: pendingAfter,
      },
    })
  } catch (err) {
    console.error('POST credentials error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Внутренняя ошибка сервера' },
      { status: 500 },
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireAdmin()
  } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const competitionId = params.id
  const body = await request.json()
  const { credentialId, action, newEmail } = body as {
    credentialId: string
    action: 'revoke' | 'reassign' | 'replace'
    newEmail?: string
  }

  if (!credentialId || !action) {
    return NextResponse.json(
      { error: 'credentialId и action обязательны' },
      { status: 400 },
    )
  }

  const credential = await prisma.competitionCredential.findFirst({
    where: { id: credentialId, competitionId },
  })

  if (!credential) {
    return NextResponse.json(
      { error: 'Ключ не найден' },
      { status: 404 },
    )
  }

  if (action === 'revoke') {
    await prisma.competitionCredential.update({
      where: { id: credentialId },
      data: { assignedTo: null, assignedAt: null },
    })
  } else if (action === 'replace') {
    if (!credential.assignedTo) {
      return NextResponse.json(
        { error: 'Ключ не назначен пользователю — нечего заменять' },
        { status: 400 },
      )
    }
    const isTrading = Boolean(credential.login)
    const freeCredential = await prisma.competitionCredential.findFirst({
      where: {
        competitionId,
        assignedTo: null,
        ...(isTrading ? { login: { not: null } } : { apiKey: { not: null } }),
      },
      orderBy: { createdAt: 'asc' },
    })
    if (!freeCredential) {
      return NextResponse.json(
        { error: isTrading ? 'Нет свободных демо-аккаунтов. Сначала добавьте новые.' : 'Нет свободных ключей. Сначала добавьте новые.' },
        { status: 400 },
      )
    }
    const userEmail = credential.assignedTo
    await prisma.competitionCredential.delete({ where: { id: credentialId } })
    await prisma.competitionCredential.update({
      where: { id: freeCredential.id },
      data: { assignedTo: userEmail, assignedAt: new Date() },
    })
  } else if (action === 'reassign') {
    if (!newEmail?.trim()) {
      return NextResponse.json(
        { error: 'Укажите email для переназначения' },
        { status: 400 },
      )
    }
    const normalizedEmail = newEmail.trim().toLowerCase()

    const existingCredential = await prisma.competitionCredential.findFirst({
      where: { competitionId, assignedTo: normalizedEmail },
    })
    if (existingCredential) {
      return NextResponse.json(
        { error: `У ${normalizedEmail} уже есть ключ в этом соревновании` },
        { status: 400 },
      )
    }

    await prisma.competitionCredential.update({
      where: { id: credentialId },
      data: { assignedTo: normalizedEmail, assignedAt: new Date() },
    })
  } else {
    return NextResponse.json(
      { error: 'Неизвестное действие' },
      { status: 400 },
    )
  }

  const [credentials, waitlist] = await Promise.all([
    prisma.competitionCredential.findMany({
      where: { competitionId },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.competitionCredentialWaitlist.findMany({
      where: { competitionId },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  const total = credentials.length
  const assigned = credentials.filter((c) => c.assignedTo !== null).length
  const available = total - assigned

  return NextResponse.json({
    credentials,
    stats: { total, assigned, available, pending: waitlist.length },
    waitlist,
  })
}

async function distributeToWaitlist(competitionId: string): Promise<number> {
  const waitlist = await prisma.competitionCredentialWaitlist.findMany({
    where: { competitionId },
    orderBy: { createdAt: 'asc' },
  })

  if (waitlist.length === 0) return 0

  let distributed = 0

  for (const entry of waitlist) {
    const credential = await prisma.competitionCredential.findFirst({
      where: { competitionId, assignedTo: null },
      orderBy: { createdAt: 'asc' },
    })

    if (!credential) break

    await prisma.competitionCredential.update({
      where: { id: credential.id },
      data: { assignedTo: entry.userEmail, assignedAt: new Date() },
    })

    await prisma.competitionCredentialWaitlist.delete({
      where: { id: entry.id },
    })

    distributed++
  }

  return distributed
}
