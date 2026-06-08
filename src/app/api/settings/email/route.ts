import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers, setMockUser, addActivity } from '../../profile/mock-data'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { email } = body as { email: string }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Некорректный email адрес' },
        { status: 400 }
      )
    }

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

    // Проверяем, не используется ли email другим пользователем
    const emailInUse = Object.values(mockUsers).some(
      (user: any) => user.id !== userId && user.email === email
    )
    
    if (emailInUse) {
      return NextResponse.json(
        { error: 'Этот email уже используется другим пользователем' },
        { status: 409 }
      )
    }

    const oldEmail = currentUser.email
    const updatedUser = {
      ...currentUser,
      email,
    }

    setMockUser(userId, updatedUser)
    
    // Добавляем активность
    addActivity(userId, {
      type: 'profile_updated',
      title: 'Email изменен',
      description: `Email изменен с ${oldEmail} на ${email}`,
    })

    return NextResponse.json({ success: true, email })
  } catch (error) {
    console.error('Error updating email:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
