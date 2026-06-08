import { type NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { verifyBugBountyAdmin } from '@/shared/lib/bug-bounty/admin-auth'
import { verifyCompetitionManager } from '@/shared/lib/bug-bounty/competition-admin-auth'

export async function isRootAdminFromRequest(request?: NextRequest): Promise<boolean> {
  if (request) {
    const bb = await verifyBugBountyAdmin(request)
    if (bb.ok) return true
  }
  const session = await getServerSession(authOptions)
  return Boolean(session?.user && (session.user as { role?: string }).role === 'admin')
}

/**
 * Корневой админ: сессия bug bounty (root) или NextAuth role=admin.
 * Для API routes передавайте request — иначе проверяется только NextAuth.
 */
export async function requireRootAdmin(
  request?: NextRequest,
): Promise<NextResponse | null> {
  if (request) {
    const bb = await verifyBugBountyAdmin(request)
    if (bb.ok) return null
  }

  const session = await getServerSession(authOptions)
  if (session?.user && (session.user as { role?: string }).role === 'admin') {
    return null
  }

  if (request) {
    const bb = await verifyBugBountyAdmin(request)
    if (!bb.ok) {
      return NextResponse.json(bb.body, { status: bb.status })
    }
  }

  return NextResponse.json(
    { error: 'Доступ запрещен. Требуются права администратора.' },
    { status: 403 },
  )
}

/**
 * Просмотр зарегистрированных пользователей платформы (User):
 * корневой BB-админ, админ соревнований или NextAuth role=admin.
 */
export async function requirePlatformUsersViewer(
  request: NextRequest,
): Promise<NextResponse | null> {
  const rootBb = await verifyBugBountyAdmin(request)
  if (rootBb.ok) return null

  const competitionBb = await verifyCompetitionManager(request)
  if (competitionBb.ok) return null

  const session = await getServerSession(authOptions)
  if (session?.user && (session.user as { role?: string }).role === 'admin') {
    return null
  }

  return NextResponse.json(rootBb.body, { status: rootBb.status })
}
