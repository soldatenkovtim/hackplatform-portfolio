import { NextRequest, NextResponse } from 'next/server'
import { syncUnifiedPasswordHashes } from '@/lib/auth/sync-unified-password'
import { prisma } from '@/shared/lib/db'
import { hashPassword } from '@/shared/lib/bug-bounty/password'
import {
  resolveBugBountyModerationScope,
} from '@/shared/lib/bug-bounty/admin-auth'


export const dynamic = 'force-dynamic'
const MIN_PASSWORD = 8

type Body = {
  password?: string
}

/**
 * Ручной сброс пароля участника.
 * PATCH /api/bug-bounty/admin/participants/:id
 *
 * Доступ: root любому; продуктовый/сезонный админ — только тем, у кого есть membership
 * в их продукте/сезоне. Это важно, чтобы сезонный админ не мог менять пароль участникам
 * чужого продукта.
 */
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const { id } = await ctx.params
  if (!id?.trim()) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const password = body.password ?? ''
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    return NextResponse.json(
      { error: `Пароль не короче ${MIN_PASSWORD} символов` },
      { status: 400 },
    )
  }

  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      memberships: {
        select: {
          seasonId: true,
          season: { select: { productId: true } },
        },
      },
    },
  })

  if (!participant) {
    return NextResponse.json({ error: 'Участник не найден' }, { status: 404 })
  }

  if (scope.kind === 'designer') {
    return NextResponse.json({ error: 'Недоступно' }, { status: 403 })
  }

  if (scope.kind !== 'root') {
    const inScope = participant.memberships.some((m) => {
      if (scope.kind === 'product') return m.season.productId === scope.productId
      if (scope.kind === 'season') return m.seasonId === scope.seasonId
      return false
    })
    if (!inScope) {
      return NextResponse.json(
        { error: 'У этого участника нет membership в вашем scope' },
        { status: 403 },
      )
    }
  }

  const passwordHash = await hashPassword(password)
  if (participant.userId) {
    await syncUnifiedPasswordHashes({
      userId: participant.userId,
      participantId: participant.id,
      passwordHash,
    })
  } else {
    await prisma.bugBountyParticipant.update({
      where: { id },
      data: { passwordHash },
      select: { id: true },
    })
  }
  return NextResponse.json({ success: true })
}
