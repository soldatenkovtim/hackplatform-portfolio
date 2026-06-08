import { NextRequest, NextResponse } from 'next/server'
import { verifyCompetitionRootAdmin } from '@/shared/lib/bug-bounty/competition-admin-auth'
import { loadCompetitions, saveCompetitions } from '@/shared/lib/competition-storage'
import { prisma } from '@/shared/lib/db'

export const dynamic = 'force-dynamic'

/** Корневой админ передаёт соревнование дизайнеру. */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await verifyCompetitionRootAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  let body: { designerId?: string }
  try {
    body = (await request.json()) as { designerId?: string }
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const designerId = body.designerId?.trim()
  if (!designerId) {
    return NextResponse.json({ error: 'Укажите designerId' }, { status: 400 })
  }

  const designer = await prisma.bugBountyAdminAccount.findFirst({
    where: { id: designerId, scopeKind: 'DESIGNER' },
    select: { id: true, login: true },
  })
  if (!designer) {
    return NextResponse.json({ error: 'Дизайнер не найден' }, { status: 404 })
  }

  const competitions = loadCompetitions()
  const index = competitions.findIndex((c) => c.id === params.id)
  if (index === -1) {
    return NextResponse.json({ error: 'Соревнование не найдено' }, { status: 404 })
  }

  const now = new Date().toISOString()
  competitions[index] = {
    ...competitions[index],
    designWorkflow: 'with_designer',
    assignedDesignerId: designer.id,
    designerAssignedAt: now,
    designerSubmittedAt: undefined,
    status: competitions[index].status === 'open' ? 'draft' : competitions[index].status,
  }
  saveCompetitions(competitions)

  return NextResponse.json({
    ok: true,
    competition: competitions[index],
    designerLogin: designer.login,
  })
}
