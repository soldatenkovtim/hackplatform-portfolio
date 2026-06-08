import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { verifyCompetitionRootAdmin } from '@/shared/lib/bug-bounty/competition-admin-auth'

export const dynamic = 'force-dynamic'

/** Список дизайнеров для назначения на соревнование (только root). */
export async function GET(request: NextRequest) {
  const auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const rows = await prisma.bugBountyAdminAccount.findMany({
    where: { scopeKind: 'DESIGNER' },
    orderBy: { login: 'asc' },
    select: { id: true, login: true, lastLoginAt: true },
  })

  return NextResponse.json({
    designers: rows.map((d) => ({
      id: d.id,
      login: d.login,
      lastLoginAt: d.lastLoginAt?.toISOString() ?? null,
    })),
  })
}
