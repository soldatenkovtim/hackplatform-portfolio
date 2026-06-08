import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/shared/lib/db'
import { getBugBountyParticipantStatus } from '@/shared/lib/bug-bounty/participant-status'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'

export const dynamic = 'force-dynamic'

/** Profile участника BB + статус записи в активный сезон продукта (`productSlug`). */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('participantKey')?.trim() ?? ''
  if (!isParticipantKey(key)) {
    return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
  }

  const productSlug = request.nextUrl.searchParams.get('productSlug')

  /**
   * Участник, у которого есть привязка к `User` (а это все, кто проходил
   * через `linkBugBountyParticipantToUser` после регистрации/входа), считается
   * «зарегистрированным» только при наличии живой платформенной сессии того
   * же пользователя. Иначе после `signOut` на лендинге BB по тому же
   * `participantKey` из `localStorage` мы продолжали бы отдавать кабинет —
   * пока вкладка не перезагружалась, юзер видел форму отправки репорта,
   * хотя из аккаунта вышел.
   */
  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { participantKey: key },
    select: { userId: true, email: true },
  })

  if (participant?.userId) {
    const session = await getSession()
    const sessionUserId = (session?.user as { id?: string } | undefined)?.id ?? null
    const sessionEmail = session?.user?.email?.trim().toLowerCase() ?? null
    const matches =
      (sessionUserId !== null && sessionUserId === participant.userId) ||
      (sessionEmail !== null &&
        sessionEmail === participant.email.trim().toLowerCase())
    if (!matches) {
      return NextResponse.json({ registered: false })
    }
  }

  const status = await getBugBountyParticipantStatus(key, productSlug)
  return NextResponse.json(status)
}
