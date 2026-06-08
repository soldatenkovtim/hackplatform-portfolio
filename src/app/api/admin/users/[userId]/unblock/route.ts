import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin'
import { getMockUsers, setMockUser, addActivity } from '@/app/api/profile/mock-data'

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
    const { comment } = body as {
      comment?: string
    }

    const mockUsers = getMockUsers()
    const targetUser = mockUsers[userId]

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Пользователь не найден' },
        { status: 404 }
      )
    }

    if (!targetUser.isBlocked) {
      return NextResponse.json(
        { error: 'Пользователь не заблокирован' },
        { status: 400 }
      )
    }

    const adminId = (session.user as any).id || session.user.email

    // Разблокируем пользователя
    const updatedUser = {
      ...targetUser,
      isBlocked: false,
      unblockedAt: new Date().toISOString(),
      unblockedBy: adminId,
      unblockComment: comment || null,
      // Сохраняем историю блокировки, но убираем активную блокировку
      previousBlockReason: targetUser.blockReason,
      previousBlockComment: targetUser.blockComment,
      previousBlockedAt: targetUser.blockedAt,
      previousBlockedBy: targetUser.blockedBy,
      blockReason: undefined,
      blockComment: undefined,
      blockedAt: undefined,
      blockedBy: undefined,
    }

    setMockUser(userId, updatedUser)

    // Добавляем активность о разблокировке
    addActivity(userId, {
      type: 'profile_updated',
      title: 'Аккаунт разблокирован',
      description: `Аккаунт разблокирован администратором.${comment ? ` Комментарий: ${comment}` : ''}`,
      metadata: {
        unblockedBy: adminId,
        unblockComment: comment,
        previousBlockReason: targetUser.blockReason,
      },
    })

    // Добавляем активность администратору
    addActivity(adminId, {
      type: 'profile_updated',
      title: 'Пользователь разблокирован',
      description: `Разблокирован пользователь: ${targetUser.name || targetUser.email}`,
      metadata: {
        unblockedUserId: userId,
        unblockComment: comment,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Пользователь успешно разблокирован',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        isBlocked: false,
      },
    })
  } catch (error) {
    console.error('Error unblocking user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
