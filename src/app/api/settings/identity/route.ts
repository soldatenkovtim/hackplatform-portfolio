import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers, setMockUser, addActivity } from '../../profile/mock-data'

export async function POST() {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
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

    // В реальном приложении здесь бы была загрузка документов и проверка модератором
    // Для демонстрации сразу помечаем как верифицированный
    // В продакшене нужно добавить статус: 'pending' | 'approved' | 'rejected'
    
    const updatedUser = {
      ...currentUser,
      identityVerified: true,
      identityVerificationDate: new Date().toISOString(),
    }

    setMockUser(userId, updatedUser)
    
    // Добавляем активность
    addActivity(userId, {
      type: 'profile_updated',
      title: 'Верификация личности',
      description: 'Заявка на верификацию личности отправлена и одобрена',
    })

    return NextResponse.json({ 
      success: true,
      identityVerified: true,
      message: 'Верификация личности успешно завершена',
    })
  } catch (error) {
    console.error('Error verifying identity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
