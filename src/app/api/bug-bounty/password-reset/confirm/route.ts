import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { hashPassword } from '@/shared/lib/bug-bounty/password'
import { hashPasswordResetToken } from '@/shared/lib/bug-bounty/password-reset'



export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Body = {
  token?: string
  password?: string
  passwordConfirm?: string
}

const MIN_PASSWORD = 8

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Body
    const token = body.token?.trim() ?? ''
    const password = body.password ?? ''
    const passwordConfirm = body.passwordConfirm ?? ''

    if (!token) {
      return NextResponse.json({ error: 'Ссылка восстановления недействительна' }, { status: 400 })
    }
    if (password.length < MIN_PASSWORD) {
      return NextResponse.json(
        { error: `Введите не менее ${MIN_PASSWORD} символов` },
        { status: 400 },
      )
    }
    if (password !== passwordConfirm) {
      return NextResponse.json({ error: 'Пароли не совпадают' }, { status: 400 })
    }

    const tokenHash = hashPasswordResetToken(token)
    const resetToken = await prisma.bugBountyPasswordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        participantId: true,
        usedAt: true,
        expiresAt: true,
      },
    })

    if (!resetToken) {
      return NextResponse.json({ error: 'Ссылка восстановления недействительна' }, { status: 400 })
    }
    if (resetToken.usedAt) {
      return NextResponse.json({ error: 'Ссылка уже использована' }, { status: 400 })
    }
    if (resetToken.expiresAt.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: 'Срок действия ссылки истёк', code: 'RESET_TOKEN_EXPIRED' },
        { status: 400 },
      )
    }

    const newPasswordHash = await hashPassword(password)
    const { participantKey } = await prisma.$transaction(async (tx) => {
      const p = await tx.bugBountyParticipant.update({
        where: { id: resetToken.participantId },
        data: { passwordHash: newPasswordHash },
        select: { participantKey: true, userId: true },
      })
      if (p.userId) {
        await tx.user.update({
          where: { id: p.userId },
          data: { passwordHash: newPasswordHash },
        })
      }
      await tx.bugBountyPasswordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      })
      await tx.bugBountyPasswordResetToken.updateMany({
        where: {
          participantId: resetToken.participantId,
          id: { not: resetToken.id },
          usedAt: null,
        },
        data: { usedAt: new Date() },
      })
      return p
    })

    return NextResponse.json({ success: true, participantKey })
  } catch (e) {
    console.error('[bug-bounty/password-reset/confirm]', e)
    return NextResponse.json({ error: 'Не удалось обновить пароль' }, { status: 500 })
  }
}
