import { NextResponse } from 'next/server'
import { generateEmailCode, setEmailVerificationCode } from '../verification-codes'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email обязателен' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    
    if (!normalizedEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Некорректный email' },
        { status: 400 }
      )
    }

    const code = generateEmailCode()
    
    // Используем email как идентификатор для хранения кода
    setEmailVerificationCode(normalizedEmail, code, normalizedEmail)

    // В продакшене здесь будет отправка email через провайдера (SendGrid, Mailgun и т.д.)
    // Сейчас просто логируем код для разработки
    console.log(`[DEV] Email verification code for ${normalizedEmail}: ${code}`)

    return NextResponse.json({
      success: true,
      message: 'Код подтверждения отправлен на email',
      // В dev режиме возвращаем код для удобства тестирования
      ...(process.env.NODE_ENV === 'development' ? { devCode: code } : {})
    })

  } catch (error) {
    console.error('Error sending email verification code:', error)
    return NextResponse.json(
      { error: 'Error при отправке кода' },
      { status: 500 }
    )
  }
}
