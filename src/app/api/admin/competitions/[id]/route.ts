import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Competition } from '@/entities/competition/types'
import { syncRatingFromCompetitionCriteria } from '@/shared/lib/rating-categories-storage'
import { markManualAlgoDeleted } from '@/shared/lib/competition-storage'
import { MANUAL_ALGO_TRADING_ID } from '@/entities/competition/model/manual-algo-trading'
import fs from 'fs'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('competitions.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

let inMemoryCompetitions: Competition[] | null = null

function loadCompetitions(): Competition[] {
  if (!isFsAvailable) {
    if (!inMemoryCompetitions) {
      inMemoryCompetitions = []
    }
    return inMemoryCompetitions
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading competitions:', error)
  }
  
  return []
}

function saveCompetitions(competitions: Competition[]) {
  if (!isFsAvailable) {
    inMemoryCompetitions = competitions
    return
  }

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(competitions, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving competitions:', error)
    inMemoryCompetitions = competitions
  }
}

// PUT - обновить соревнование
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const body = await request.json()
    const competitions = loadCompetitions()
    const index = competitions.findIndex(c => c.id === params.id)

    if (index === -1) {
      return NextResponse.json(
        { error: 'Соревнование не найдено' },
        { status: 404 }
      )
    }

    competitions[index] = {
      ...competitions[index],
      ...body,
      id: params.id,
    }

    saveCompetitions(competitions)

    const saved = competitions[index]
    if (saved.scoringMode === 'profit_loss') {
      syncRatingFromCompetitionCriteria(saved.id, saved.registrationCriteria)
    }

    return NextResponse.json(saved)
  } catch (error) {
    console.error('Error updating competition:', error)
    return NextResponse.json(
      { error: 'Error при обновлении соревнования' },
      { status: 500 }
    )
  }
}

// DELETE - удалить соревнование
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const competitions = loadCompetitions()
    const index = competitions.findIndex(c => c.id === params.id)

    if (index === -1) {
      return NextResponse.json(
        { error: 'Соревнование не найдено' },
        { status: 404 }
      )
    }

    competitions.splice(index, 1)
    saveCompetitions(competitions)

    if (params.id === MANUAL_ALGO_TRADING_ID) {
      markManualAlgoDeleted()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting competition:', error)
    return NextResponse.json(
      { error: 'Error при удалении соревнования' },
      { status: 500 }
    )
  }
}
