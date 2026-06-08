import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers, setMockUser, addActivity } from '../../../profile/mock-data'
import { getVerificationCode, deleteVerificationCode } from '../verification-codes'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { phone, code } = body as { phone: string; code: string }

    if (!phone || !code) {
      return NextResponse.json(
        { error: 'Номер телефона и код обязательны' },
        { status: 400 }
      )
    }

    // Получаем сохраненный код
    const storedCode = getVerificationCode(userId)

    if (!storedCode) {
      return NextResponse.json(
        { error: 'Код не найден. Запросите новый код.' },
        { status: 404 }
      )
    }

    if (storedCode.phone !== phone) {
      return NextResponse.json(
        { error: 'Номер телефона не совпадает' },
        { status: 400 }
      )
    }

    if (Date.now() > storedCode.expiresAt) {
      deleteVerificationCode(userId)
      return NextResponse.json(
        { error: 'Код истек. Запросите новый код.' },
        { status: 400 }
      )
    }

    if (storedCode.code !== code) {
      return NextResponse.json(
        { error: 'Неверный код подтверждения' },
        { status: 400 }
      )
    }

    // Код верный, верифицируем телефон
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

    const updatedUser = {
      ...currentUser,
      phone,
      phoneVerified: true,
    }

    setMockUser(userId, updatedUser)
    
    // Удаляем использованный код
    deleteVerificationCode(userId)
    
    // Добавляем активность
    addActivity(userId, {
      type: 'profile_updated',
      title: 'Телефон верифицирован',
      description: `Номер телефона ${phone} успешно верифицирован`,
    })

    return NextResponse.json({ 
      success: true,
      phone,
      phoneVerified: true,
    })
  } catch (error) {
    console.error('Error verifying phone:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
