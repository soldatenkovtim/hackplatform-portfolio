import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  getFriendships,
  getFriendRequests,
  addFriend,
  removeFriendRequest,
  addFriendRequest,
} from '../mock-data'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')
    
    if (!targetUserId && !session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = targetUserId || (session?.user as any)?.id || session?.user?.email
    const friendships = await getFriendships()
    const friendIds = friendships[userId] || []
    
    const friends = await prisma.user.findMany({
      where: { id: { in: friendIds } },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
      },
    })
    
    return NextResponse.json({ friends })
  } catch (error) {
    console.error('Error fetching friends:', error)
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
    const { usernameOrEmail } = body as { usernameOrEmail?: string }

    if (!usernameOrEmail) {
      return NextResponse.json({ error: 'Username or email is required' }, { status: 400 })
    }

    const targetUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: usernameOrEmail.toLowerCase() },
          { email: usernameOrEmail.toLowerCase() },
        ],
      },
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (targetUser.id === userId) {
      return NextResponse.json({ error: 'Cannot add yourself as a friend' }, { status: 400 })
    }

    const friendships = await getFriendships()
    const friendIds = friendships[userId] || []
    const friendRequests = await getFriendRequests()
    
    if (friendIds.includes(targetUser.id)) {
      return NextResponse.json({ error: 'Already friends' }, { status: 400 })
    }

    const pendingRequests = friendRequests[targetUser.id] || []
    if (pendingRequests.includes(userId)) {
      return NextResponse.json({ error: 'Friend request already sent' }, { status: 400 })
    }

    const reverseRequests = friendRequests[userId] || []
    if (reverseRequests.includes(targetUser.id)) {
      await addFriend(userId, targetUser.id)
      await removeFriendRequest(targetUser.id, userId)
      return NextResponse.json({ 
        message: 'Friend request accepted automatically',
        friend: {
          id: targetUser.id,
          name: targetUser.name,
          username: targetUser.username,
          avatar: targetUser.avatar,
        }
      })
    }

    await addFriendRequest(userId, targetUser.id)

    return NextResponse.json({ 
      message: 'Friend request sent successfully',
      user: {
        id: targetUser.id,
        name: targetUser.name,
        username: targetUser.username,
        avatar: targetUser.avatar,
      }
    })
  } catch (error) {
    console.error('Error adding friend:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
