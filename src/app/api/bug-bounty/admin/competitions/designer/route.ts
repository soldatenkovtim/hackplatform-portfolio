import { NextRequest, NextResponse } from 'next/server'
import { verifyCompetitionDesigner } from '@/shared/lib/bug-bounty/competition-admin-auth'
import { loadCompetitions } from '@/shared/lib/competition-storage'

export const dynamic = 'force-dynamic'

/** Competitions, назначенные текущему дизайнеру. */
export async function GET(request: NextRequest) {
  const auth = await verifyCompetitionDesigner(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const designerId = auth.resolved.adminId!
  const list = loadCompetitions().filter(
    (c) =>
      c.assignedDesignerId === designerId &&
      (c.designWorkflow === 'with_designer' || c.designWorkflow === 'designer_done'),
  )

  return NextResponse.json(list)
}
