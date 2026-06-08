import { type NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRootAdmin } from '@/lib/require-root-admin'

export async function GET(request: NextRequest) {
  try {
    const denied = await requireRootAdmin(request)
    if (denied) return denied
    
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    
    const [
      totalUsers,
      roleStats,
      newUsersToday,
      newUsersWeek,
      newUsersMonth,
      activeUsersWeek,
      verifiedUsers,
      totalNotifications,
      unreadNotifications,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
      prisma.user.count({
        where: { createdAt: { gte: today } },
      }),
      prisma.user.count({
        where: { createdAt: { gte: weekAgo } },
      }),
      prisma.user.count({
        where: { createdAt: { gte: monthAgo } },
      }),
      prisma.user.count({
        where: { lastSeenAt: { gte: weekAgo } },
      }),
      prisma.user.count({
        where: { emailVerified: { not: null } },
      }),
      prisma.notification.count(),
      prisma.notification.count({
        where: { read: false },
      }),
    ])
    
    const roleStatsMap: Record<string, number> = {}
    roleStats.forEach(r => {
      roleStatsMap[r.role] = r._count
    })
    
    return NextResponse.json({
      users: {
        total: totalUsers,
        byRole: roleStatsMap,
        newToday: newUsersToday,
        newThisWeek: newUsersWeek,
        newThisMonth: newUsersMonth,
        activeThisWeek: activeUsersWeek,
        verified: verifiedUsers,
        verifiedPercent: totalUsers > 0 ? Math.round((verifiedUsers / totalUsers) * 100) : 0,
      },
      notifications: {
        total: totalNotifications,
        unread: unreadNotifications,
      },
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Error получения статистики' }, { status: 500 })
  }
}
