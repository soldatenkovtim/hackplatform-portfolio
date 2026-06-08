import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  getFriendRequests,
  addFriend,
  removeFriendRequest,
} from '../mock-data'

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const friendRequests = await getFriendRequests()
    const requestIds = friendRequests[userId] || []
    
    const users = await prisma.user.findMany({
      where: { id: { in: requestIds } },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
      },
    })
    
    return NextResponse.json({ requests: users })
  } catch (error) {
    console.error('Error fetching friend requests:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { fromUserId, action } = body as { fromUserId?: string; action?: 'accept' | 'reject' }

    if (!fromUserId || !action) {
      return NextResponse.json({ error: 'fromUserId and action are required' }, { status: 400 })
    }

    if (action === 'accept') {
      await addFriend(userId, fromUserId)
      await removeFriendRequest(fromUserId, userId)
      return NextResponse.json({ message: 'Friend request accepted' })
    } else if (action === 'reject') {
      await removeFriendRequest(fromUserId, userId)
      return NextResponse.json({ message: 'Friend request rejected' })
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error handling friend request:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
