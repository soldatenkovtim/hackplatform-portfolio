import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { isUserDeactivated } from '@/lib/deactivate-user-account'
import { resolveSessionUser } from '@/lib/resolve-session-user'
import { generateCode, setVerificationCode } from '../../../phone/verification-codes'

export async function POST() {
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

    if (!dbUser.phone) {
      return NextResponse.json(
        { error: 'Для удаления аккаунта укажите номер телефона в настройках' },
        { status: 400 },
      )
    }

    const code = generateCode()
    setVerificationCode(`delete-${dbUser.id}`, code, dbUser.phone, 10 * 60 * 1000)

    console.log(`[DEV] Account deactivation code for ${dbUser.phone}: ${code}`)

    return NextResponse.json({
      success: true,
      message: 'Код подтверждения отправлен на ваш номер телефона',
      ...(process.env.NODE_ENV === 'development' && { devCode: code }),
    })
  } catch (error) {
    console.error('Error sending deletion code:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
