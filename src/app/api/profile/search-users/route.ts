import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers } from '../mock-data'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ users: [] })
    }

    const userId = (session.user as any).id || session.user.email
    const mockUsers = getMockUsers()
    const searchQuery = query.toLowerCase().trim()
    
    // Ищем пользователей по частичному совпадению username или email
    // Исключаем текущего пользователя и уже добавленных друзей
    const matchingUsers = Object.values(mockUsers)
      .filter((user: any) => {
        // Исключаем текущего пользователя
        if (user.id === userId) return false
        
        // Проверяем совпадение по username
        const usernameMatch = user.username?.toLowerCase().includes(searchQuery)
        
        // Проверяем совпадение по email (только если это похоже на email)
        const emailMatch = searchQuery.includes('@') && 
          user.email?.toLowerCase().includes(searchQuery)
        
        // Проверяем совпадение по имени
        const nameMatch = user.name?.toLowerCase().includes(searchQuery)
        
        return usernameMatch || emailMatch || nameMatch
      })
      .map((user: any) => ({
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      }))
      .slice(0, 10) // Ограничиваем до 10 результатов
    
    return NextResponse.json({ users: matchingUsers })
  } catch (error) {
    console.error('Error searching users:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
