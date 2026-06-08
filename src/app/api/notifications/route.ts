import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }
    
    const userId = (session.user as any).id
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const unreadOnly = searchParams.get('unread') === 'true'
    
    const where: any = { recipientId: userId }
    if (unreadOnly) {
      where.read = false
    }
    
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.notification.count({
        where: { recipientId: userId, read: false },
      }),
    ])
    
    return NextResponse.json({
      notifications,
      unreadCount,
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Error получения уведомлений' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }
    
    const userId = (session.user as any).id
    const body = await request.json()
    const { notificationId, markAllRead } = body
    
    if (markAllRead) {
      await prisma.notification.updateMany({
        where: {
          recipientId: userId,
          read: false,
        },
        data: {
          read: true,
          readAt: new Date(),
        },
      })
      
      return NextResponse.json({ success: true, message: 'Все уведомления прочитаны' })
    }
    
    if (notificationId) {
      const notification = await prisma.notification.findFirst({
        where: { id: notificationId, recipientId: userId },
      })
      
      if (!notification) {
        return NextResponse.json({ error: 'Уведомление не найдено' }, { status: 404 })
      }
      
      await prisma.notification.update({
        where: { id: notificationId },
        data: {
          read: true,
          readAt: new Date(),
        },
      })
      
      return NextResponse.json({ success: true })
    }
    
    return NextResponse.json({ error: 'Укажите notificationId или markAllRead' }, { status: 400 })
  } catch (error) {
    console.error('Error updating notification:', error)
    return NextResponse.json(
      { error: 'Error обновления уведомления' },
      { status: 500 }
    )
  }
}
