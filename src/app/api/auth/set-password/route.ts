import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { findUserByEmailAsync, updateUserPassword } from '@/app/api/profile/mock-data'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email) {
      return NextResponse.json({ error: 'Email обязателен' }, { status: 400 })
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Пароль должен быть минимум 6 символов' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    const user = await findUserByEmailAsync(normalizedEmail)
    if (!user) {
      return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 })
    }

    const hasPassword =
      typeof user.passwordHash === 'string' && user.passwordHash.length > 0
    if (hasPassword) {
      return NextResponse.json(
        { error: 'Пароль уже задан. Войдите или восстановите доступ.' },
        { status: 403 }
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await updateUserPassword(user.id, passwordHash)

    if (!user.emailVerified) {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Пароль успешно установлен',
    })
  } catch (error) {
    console.error('Set password error:', error)
    return NextResponse.json({ error: 'Error при установке пароля' }, { status: 500 })
  }
}
