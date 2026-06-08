import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { getEmailVerificationCode, deleteEmailVerificationCode } from '../verification-codes'
import { findUserByEmail, setMockUser } from '@/app/api/profile/mock-data'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email и код обязательны' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const storedCode = getEmailVerificationCode(normalizedEmail)

    console.log(`[DEV] Verifying code for ${normalizedEmail}:`, {
      providedCode: code,
      storedCode: storedCode?.code,
      hasStoredCode: !!storedCode
    })

    if (!storedCode) {
      return NextResponse.json(
        { error: 'Код не найден или истек. Запросите новый код.' },
        { status: 400 }
      )
    }

    if (Date.now() > storedCode.expiresAt) {
      deleteEmailVerificationCode(normalizedEmail)
      return NextResponse.json(
        { error: 'Код истек. Запросите новый код.' },
        { status: 400 }
      )
    }

    if (storedCode.code !== code) {
      return NextResponse.json(
        { error: 'Неверный код' },
        { status: 400 }
      )
    }

    // Код верный - помечаем email как подтвержденный
    deleteEmailVerificationCode(normalizedEmail)
    
    // Генерируем токен для автоматической авторизации
    const autoLoginToken = crypto.randomBytes(32).toString('hex')
    const autoLoginTokenExpires = Date.now() + 5 * 60 * 1000 // 5 минут
    
    // Обновляем статус верификации пользователя в mock-data
    const user = findUserByEmail(normalizedEmail)
    if (user) {
      setMockUser(user.id, {
        ...user,
        emailVerified: true,
        autoLoginToken,
        autoLoginTokenExpires,
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Email успешно подтвержден',
      autoLoginToken,
    })

  } catch (error) {
    console.error('Error verifying email:', error)
    return NextResponse.json(
      { error: 'Error при проверке кода' },
      { status: 500 }
    )
  }
}
