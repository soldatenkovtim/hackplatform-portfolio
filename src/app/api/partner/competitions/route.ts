import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { Competition } from '@/entities/competition/types'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'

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
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userRole = (session.user as any)?.role
    const userId = (session.user as any)?.id || session.user.email

    // Проверяем, что пользователь является партнером
    const isPartner = userRole === 'partner' || userId === 'partner-1' || session.user.email === 'partner@example.com'
    
    if (!isPartner) {
      return NextResponse.json(
        { error: 'Доступ запрещен. Только для партнеров.' },
        { status: 403 }
      )
    }

    // Загружаем все соревнования
    const allCompetitions = loadCompetitions()

    // Получаем конкурсы, связанные с этим партнером
    // Если у соревнования нет partnerId, показываем все соревнования партнеру
    const partnerId = userId === 'partner-1' ? 'partner-1' : userId
    const partnerCompetitions = allCompetitions.filter(
      (comp) => !comp.partnerId || comp.partnerId === partnerId
    )

    // Вычисляем статистику
    const stats = {
      totalCompetitions: partnerCompetitions.length,
      activeCompetitions: partnerCompetitions.filter((c) => c.status === 'open').length,
      closedCompetitions: partnerCompetitions.filter((c) => c.status === 'closed').length,
      upcomingCompetitions: partnerCompetitions.filter((c) => c.status === 'upcoming').length,
      totalParticipants: partnerCompetitions.reduce((sum, c) => sum + c.participantsCount, 0),
      totalPrize: partnerCompetitions
        .filter((c) => c.prize)
        .reduce((sum, c) => {
          const prizeValue = parseInt(c.prize?.replace(/[^\d]/g, '') || '0')
          return sum + prizeValue
        }, 0),
    }

    return NextResponse.json({
      competitions: partnerCompetitions,
      stats,
    })
  } catch (error) {
    console.error('Error fetching partner competitions:', error)
    return NextResponse.json(
      { error: 'Error при загрузке данных' },
      { status: 500 }
    )
  }
}
