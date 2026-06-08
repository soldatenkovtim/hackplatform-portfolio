import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import {
  getMockUsers,
  getFriendships,
  getFriendRequests,
} from '../../mock-data'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const targetUserId = searchParams.get('userId')

    if (!targetUserId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const currentUserId = (session.user as any).id || session.user.email
    const friendships = await getFriendships()
    const friendRequests = await getFriendRequests()
    const mockUsers = await getMockUsers()

    // Проверяем, существует ли пользователь
    if (!mockUsers[targetUserId]) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Нельзя проверять статус дружбы с самим собой
    if (targetUserId === currentUserId) {
      return NextResponse.json({ status: 'self' })
    }

    // Проверяем, друзья ли они уже
    const currentUserFriends = friendships[currentUserId] || []
    if (currentUserFriends.includes(targetUserId)) {
      return NextResponse.json({ status: 'friends' })
    }

    // Проверяем, отправлена ли заявка текущим пользователем
    const pendingRequestsToTarget = friendRequests[targetUserId] || []
    if (pendingRequestsToTarget.includes(currentUserId)) {
      return NextResponse.json({ status: 'pending_sent' })
    }

    // Проверяем, получена ли заявка от целевого пользователя
    const pendingRequestsToCurrentUser = friendRequests[currentUserId] || []
    if (pendingRequestsToCurrentUser.includes(targetUserId)) {
      return NextResponse.json({ status: 'pending_received' })
    }

    // Не друзья и нет заявок
    return NextResponse.json({ status: 'none' })
  } catch (error) {
    console.error('Error checking friendship status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
