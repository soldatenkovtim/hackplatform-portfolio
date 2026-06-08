import { NextResponse } from 'next/server'
import { loadCompetitions } from '@/shared/lib/competition-storage'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const competitions = loadCompetitions()
    const categories = competitions
      .map((competition) => ({
        id: competition.id,
        label: competition.leaderboardBadgeLabel?.trim() || competition.title,
        active: true,
      }))
      .filter((item) => item.label.trim().length > 0)

    return NextResponse.json({ categories, marketFilter: null })
  } catch (error) {
    console.error('[api/rating/categories] error:', error)
    return NextResponse.json({ error: 'Failed to load categories' }, { status: 500 })
  }
}
