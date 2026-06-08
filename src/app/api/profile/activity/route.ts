import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getActivityHistory, initializeMockFriends } from '../mock-data'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Инициализируем искусственных друзей
    initializeMockFriends()

    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId') || ((session.user as any).id || session.user.email)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Получаем историю активности пользователя
    const activityHistory = getActivityHistory()
    let activities = activityHistory[userId] || []

    // Если истории нет, создаем начальную активность (только для текущего пользователя)
    if (activities.length === 0 && userId === ((session.user as any).id || session.user.email)) {
      const now = new Date().toISOString()
      activities = [
        {
          id: `activity-${userId}-1`,
          type: 'profile_updated',
          title: 'Profile создан',
          description: 'Вы присоединились к платформе',
          timestamp: now,
        }
      ]
      activityHistory[userId] = activities
    }

    // Сортируем по дате (новые сначала)
    activities = [...activities].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    // Применяем пагинацию
    const paginatedActivities = activities.slice(offset, offset + limit)

    return NextResponse.json({
      activities: paginatedActivities,
      total: activities.length,
      limit,
      offset,
    })
  } catch (error) {
    console.error('Error fetching activity history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
