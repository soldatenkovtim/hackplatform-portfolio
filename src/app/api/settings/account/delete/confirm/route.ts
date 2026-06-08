import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { deactivateUserAccount, isUserDeactivated } from '@/lib/deactivate-user-account'
import { resolveSessionUser } from '@/lib/resolve-session-user'
import { getVerificationCode, deleteVerificationCode } from '../../../phone/verification-codes'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const dbUser = await resolveSessionUser(session)

    if (!dbUser) {
      return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 })
    }

    if (isUserDeactivated(dbUser)) {
      return NextResponse.json({ error: 'Аккаунт уже деактивирован' }, { status: 400 })
    }

    const body = await request.json()
    const { code } = body as { code: string }

    if (!code) {
      return NextResponse.json(
        { error: 'Код подтверждения обязателен' },
        { status: 400 },
      )
    }

    const storedCode = getVerificationCode(`delete-${dbUser.id}`)

    if (!storedCode) {
      return NextResponse.json(
        { error: 'Код не найден. Запросите новый код.' },
        { status: 404 },
      )
    }

    if (Date.now() > storedCode.expiresAt) {
      deleteVerificationCode(`delete-${dbUser.id}`)
      return NextResponse.json(
        { error: 'Код истек. Запросите новый код.' },
        { status: 400 },
      )
    }

    if (storedCode.code !== code) {
      return NextResponse.json(
        { error: 'Неверный код подтверждения' },
        { status: 400 },
      )
    }

    await deactivateUserAccount(dbUser.id)
    deleteVerificationCode(`delete-${dbUser.id}`)

    return NextResponse.json({
      success: true,
      message: 'Аккаунт деактивирован',
    })
  } catch (error) {
    console.error('Error deactivating account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
