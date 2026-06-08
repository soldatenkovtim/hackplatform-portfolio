import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { getBugBountyParticipantStatus } from '@/shared/lib/bug-bounty/participant-status'
import { DEFAULT_BUG_BOUNTY_PRODUCT_SLUG } from '@/shared/lib/bug-bounty/products'
import { upsertParticipantProgramParticipation } from '@/shared/lib/bug-bounty/program-participation'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'

export const dynamic = 'force-dynamic'

type Body = {
  participantKey?: string
  productSlug?: string
}

/** Запись уже существующего участника BB в активный сезон продукта (без автозаписи при входе). */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Body
    const participantKey = body.participantKey?.trim() ?? ''
    const productSlug =
      body.productSlug?.trim() || DEFAULT_BUG_BOUNTY_PRODUCT_SLUG

    if (!isParticipantKey(participantKey)) {
      return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
    }

    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { participantKey },
      select: { id: true },
    })
    if (!participant) {
      return NextResponse.json({ error: 'Участник не найден' }, { status: 404 })
    }

    await upsertParticipantProgramParticipation(participant.id, productSlug)

    const status = await getBugBountyParticipantStatus(participantKey, productSlug)
    if (!status.registered) {
      return NextResponse.json({ error: 'Участник не найден' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      email: status.email,
      displayName: status.displayName,
      phone: status.phone,
      programEnrollment: status.programEnrollment,
    })
  } catch (e) {
    console.error('[bug-bounty/enroll-program]', e)
    return NextResponse.json({ error: 'Не удалось записаться в программу' }, { status: 500 })
  }
}
