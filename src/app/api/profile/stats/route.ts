import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { resolveProfileCompetitionUserEmail } from '@/shared/lib/profile-competition-stats'
import { computeUnifiedProfileStats } from '@/shared/lib/profile-stats'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')

    if (!targetUserId && !session?.user) {
      return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
    }

    const userEmail = await resolveProfileCompetitionUserEmail(
      targetUserId,
      session?.user?.email,
    )

    if (!userEmail) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 },
      )
    }

    const stats = await computeUnifiedProfileStats(userEmail)
    return NextResponse.json(stats)
  } catch (error) {
    console.error('[profile/stats]', error)
    return NextResponse.json(
      { error: 'Error при загрузке статистики' },
      { status: 500 },
    )
  }
}
