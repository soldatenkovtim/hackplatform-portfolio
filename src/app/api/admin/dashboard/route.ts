import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Competition } from '@/entities/competition/types'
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

export async function GET(request: NextRequest) {
  try {
    // Проверяем права администратора
    const adminCheck = await requireAdmin(request)
    if (adminCheck) {
      return adminCheck
    }

    // Получаем все соревнования из файла
    const allCompetitions = loadCompetitions()

    // Вычисляем статистику по всем соревнованиям
    const stats = {
      totalCompetitions: allCompetitions.length,
      activeCompetitions: allCompetitions.filter((c) => c.status === 'open').length,
      closedCompetitions: allCompetitions.filter((c) => c.status === 'closed').length,
      upcomingCompetitions: allCompetitions.filter((c) => c.status === 'upcoming').length,
      totalParticipants: allCompetitions.reduce((sum, c) => sum + (c.participantsCount || 0), 0),
      totalPrize: allCompetitions
        .filter((c) => c.prize)
        .reduce((sum, c) => {
          const prizeValue = parseInt(c.prize?.replace(/[^\d]/g, '') || '0')
          return sum + prizeValue
        }, 0),
    }

    return NextResponse.json({
      competitions: allCompetitions,
      stats,
    })
  } catch (error) {
    console.error('Error fetching admin dashboard data:', error)
    return NextResponse.json(
      { error: 'Error при загрузке данных' },
      { status: 500 }
    )
  }
}
