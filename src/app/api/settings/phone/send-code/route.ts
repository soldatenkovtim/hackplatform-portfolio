import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers, setMockUser } from '../../../profile/mock-data'
import { generateCode, setVerificationCode } from '../verification-codes'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { phone } = body as { phone: string }

    if (!phone || !/^\+?[1-9]\d{1,14}$/.test(phone.replace(/\s/g, ''))) {
      return NextResponse.json(
        { error: 'Некорректный номер телефона' },
        { status: 400 }
      )
    }

    // Генерируем код
    const code = generateCode()
    
    // Сохраняем код
    setVerificationCode(userId, code, phone)

    // В реальном приложении здесь бы была отправка SMS через сервис (Twilio, SMS.ru и т.д.)
    // Для разработки выводим код в консоль
    console.log(`[DEV] Verification code for ${phone}: ${code}`)

    const mockUsers = getMockUsers()
    let currentUser = mockUsers[userId]
    
    if (!currentUser) {
      const now = new Date().toISOString()
      currentUser = {
        id: userId,
        name: session.user.name || 'Пользователь',
        email: session.user.email || '',
        username: null,
        createdAt: now,
        lastSeenAt: now,
        avatar: session.user.image || null,
      }
    }

    // Сохраняем номер телефона (но не верифицированный)
    const updatedUser = {
      ...currentUser,
      phone,
      phoneVerified: false,
    }

    setMockUser(userId, updatedUser)

    return NextResponse.json({ 
      success: true,
      message: 'Код отправлен на номер телефона',
      // В разработке возвращаем код для удобства тестирования
      ...(process.env.NODE_ENV === 'development' && { devCode: code }),
    })
  } catch (error) {
    console.error('Error sending verification code:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

