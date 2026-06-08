import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { findUserByEmailAsync, updateUserPassword } from '@/app/api/profile/mock-data'
import { getSession } from '@/lib/auth'
import { getActivePasswordHash } from '@/lib/user-password-status'
import { verifyUserPassword } from '@/lib/verify-user-password'

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const body = await request.json()
    const { currentPassword, newPassword, verificationCode } = body

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Новый пароль должен быть минимум 6 символов' },
        { status: 400 },
      )
    }

    const email = session.user.email.toLowerCase().trim()
    const user = await findUserByEmailAsync(email)
    if (!user) {
      return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 })
    }

    const requiresEmailCode = process.env.PASSWORD_CHANGE_EMAIL_CODE === 'true'

    if (requiresEmailCode) {
      if (!verificationCode || String(verificationCode).length !== 6) {
        return NextResponse.json(
          { error: 'Введите 6-значный код из письма' },
          { status: 400 },
        )
      }
      // TODO: проверить verificationCode в БД после подключения SMTP
      return NextResponse.json(
        { error: 'Подтверждение по email пока не настроено' },
        { status: 503 },
      )
    }

    if (!currentPassword || typeof currentPassword !== 'string') {
      return NextResponse.json(
        { error: 'Введите текущий пароль' },
        { status: 400 },
      )
    }

    const storedHash = await getActivePasswordHash(user.id, email)
    if (!storedHash) {
      return NextResponse.json(
        {
          error:
            'Пароль для входа не найден в аккаунте. Выйдите и войдите с паролем или восстановите доступ.',
        },
        { status: 403 },
      )
    }

    const isCurrentValid = await verifyUserPassword(currentPassword, storedHash)
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: 'Неверный текущий пароль' },
        { status: 401 },
      )
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12)
    await updateUserPassword(user.id, newPasswordHash)

    return NextResponse.json({
      success: true,
      message: 'Пароль успешно изменён',
    })
  } catch (error) {
    console.error('Change password error:', error)
    return NextResponse.json(
      { error: 'Error при смене пароля' },
      { status: 500 },
    )
  }
}
