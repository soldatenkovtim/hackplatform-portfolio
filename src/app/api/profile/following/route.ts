import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getFollowing } from '../mock-data'

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id || session.user.email
    const following = await getFollowing()
    const followingIds = following[userId] || []
    
    const followingUsers = await prisma.user.findMany({
      where: { id: { in: followingIds } },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
      },
    })
    
    return NextResponse.json({ 
      following: followingUsers,
      followingIds 
    })
  } catch (error) {
    console.error('Error fetching following:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
