import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { apiClient } from '@/lib/api-client'

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { username } = body

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 })
    }

    // Получаем ID пользователя из сессии
    const userId = (session.user as any).id || session.user.email

    // Обновляем username через Backend API
    try {
      const updatedUser = await apiClient.updateUser(userId, { username }) as { username?: string }
      
      // Также обновляем в локальном хранилище для совместимости
      const { getMockUsers, setMockUser, getTakenUsernames, setTakenUsername } = await import('../mock-data')
      const mockUsers = getMockUsers()
      const takenUsernames = getTakenUsernames()
      const currentUser = mockUsers[userId]
      
      if (currentUser) {
        // Освобождаем старый username
        if (currentUser.username) {
          setTakenUsername(currentUser.username.toLowerCase(), false)
        }
        // Занимаем новый username
        setTakenUsername(username.toLowerCase(), true)
        // Обновляем пользователя
        setMockUser(userId, { ...currentUser, username })
      }
      
      return NextResponse.json({ 
        success: true,
        username: updatedUser?.username || username
      })
    } catch (error: any) {
      console.error('Error updating username with backend:', error)
      return NextResponse.json(
        { error: error.message || 'Error при обновлении username' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error updating username:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
