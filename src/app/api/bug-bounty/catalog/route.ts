import { NextResponse } from 'next/server'
import {
  formatSeasonTimingLabel,
  getLandingBugBountyCatalogCards,
} from '@/shared/lib/bug-bounty/catalog'


export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Публичная сводка для карточек на /bugbounty (сезон + участники из БД). */
export async function GET() {
  try {
    const cards = await getLandingBugBountyCatalogCards()
    return NextResponse.json({
      cards: cards.map((c) => ({
        ...c,
        timingLabel: formatSeasonTimingLabel(c),
      })),
    })
  } catch (e) {
    console.error('[bug-bounty/catalog]', e)
    return NextResponse.json({ error: 'Не удалось загрузить программы' }, { status: 500 })
  }
}
