import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin'
import { getMockUsers, setMockUser, addActivity } from '@/app/api/profile/mock-data'
import { BanReason } from '@/entities/user/types'

export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    // Проверяем права администратора
    const adminCheck = await requireAdmin(request)
    if (adminCheck) {
      return adminCheck
    }

    const session = await getSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userId } = params
    const body = await request.json()
    const { reason, comment } = body as {
      reason: BanReason
      comment: string
    }

    if (!reason || !comment) {
      return NextResponse.json(
        { error: 'Причина и комментарий обязательны' },
        { status: 400 }
      )
    }

    const mockUsers = getMockUsers()
    const targetUser = mockUsers[userId]

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Пользователь не найден' },
        { status: 404 }
      )
    }

    const adminId = (session.user as any).id || session.user.email

    // Блокируем пользователя
    const updatedUser = {
      ...targetUser,
      isBlocked: true,
      blockedAt: new Date().toISOString(),
      blockedBy: adminId,
      blockReason: reason,
      blockComment: comment,
    }

    setMockUser(userId, updatedUser)

    // Добавляем активность о блокировке
    addActivity(userId, {
      type: 'profile_updated',
      title: 'Аккаунт заблокирован',
      description: `Аккаунт заблокирован администратором. Причина: ${reason}`,
      metadata: {
        blockedBy: adminId,
        blockReason: reason,
        blockComment: comment,
      },
    })

    // Добавляем активность администратору
    addActivity(adminId, {
      type: 'profile_updated',
      title: 'Пользователь заблокирован',
      description: `Заблокирован пользователь: ${targetUser.name || targetUser.email}`,
      metadata: {
        blockedUserId: userId,
        blockReason: reason,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Пользователь успешно заблокирован',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        isBlocked: true,
      },
    })
  } catch (error) {
    console.error('Error blocking user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
