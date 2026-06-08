import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getFollowing, addFollowing, removeFollowing } from '../mock-data'

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const following = await getFollowing()
    const followingIds = following[userId] || []
    
    return NextResponse.json({ followingIds })
  } catch (error) {
    console.error('Error fetching following:', error)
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
    const { userId: targetUserId } = body as { userId?: string }

    if (!targetUserId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    if (targetUserId === userId) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })
    }

    const following = await getFollowing()
    const followingIds = following[userId] || []

    if (followingIds.includes(targetUserId)) {
      return NextResponse.json({ error: 'Already following' }, { status: 400 })
    }

    await addFollowing(userId, targetUserId)

    return NextResponse.json({ 
      message: 'Successfully followed user',
      followingIds: [...followingIds, targetUserId]
    })
  } catch (error) {
    console.error('Error following user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { userId: targetUserId } = body as { userId?: string }

    if (!targetUserId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    const following = await getFollowing()
    const followingIds = following[userId] || []

    if (!followingIds.includes(targetUserId)) {
      return NextResponse.json({ error: 'Not following this user' }, { status: 400 })
    }

    await removeFollowing(userId, targetUserId)

    return NextResponse.json({ 
      message: 'Successfully unfollowed user',
      followingIds: followingIds.filter((id: string) => id !== targetUserId)
    })
  } catch (error) {
    console.error('Error unfollowing user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
