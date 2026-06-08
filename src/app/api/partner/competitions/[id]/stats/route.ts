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

function getCompetitionById(id: string): Competition | undefined {
  const competitions = loadCompetitions()
  return competitions.find(competition => competition.id === id)
}

// Mock данные для статистики конкурса
// В реальном приложении эти данные будут браться из базы данных
function getMockCompetitionStats(competitionId: string) {
  // Генерируем реалистичные данные на основе ID конкурса
  const baseParticipants = 150
  const baseSolutions = 85
  const seed = competitionId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  
  const participantsCount = baseParticipants + (seed % 300)
  const solutionsCount = baseSolutions + (seed % 200)
  const submissionsCount = solutionsCount + Math.floor(seed % 50)
  
  // Топ участников
  const topParticipants = [
    {
      id: 'user-1',
      name: 'Алексей Петров',
      username: 'alexey_ml',
      rank: 1,
      score: 0.95,
      submissions: 12,
      lastSubmission: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user-2',
      name: 'Мария Соколова',
      username: 'maria_ds',
      rank: 2,
      score: 0.92,
      submissions: 10,
      lastSubmission: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user-3',
      name: 'Дмитрий Иванов',
      username: 'dmitry_ai',
      rank: 3,
      score: 0.89,
      submissions: 8,
      lastSubmission: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user-4',
      name: 'Анна Козлова',
      username: 'anna_ml',
      rank: 4,
      score: 0.87,
      submissions: 9,
      lastSubmission: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'user-5',
      name: 'Иван Сидоров',
      username: 'ivan_ds',
      rank: 5,
      score: 0.85,
      submissions: 7,
      lastSubmission: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ]
  
  // Статистика по оценкам
  const scoreDistribution = {
    excellent: Math.floor(participantsCount * 0.1), // 90-100%
    good: Math.floor(participantsCount * 0.2), // 80-89%
    average: Math.floor(participantsCount * 0.3), // 70-79%
    belowAverage: Math.floor(participantsCount * 0.3), // 60-69%
    poor: participantsCount - Math.floor(participantsCount * 0.9), // <60%
  }
  
  return {
    competitionId,
    participantsCount,
    applicationsCount: participantsCount,
    solutionsCount,
    submissionsCount,
    topParticipants,
    scoreDistribution,
    averageScore: 0.78,
    medianScore: 0.75,
    bestScore: 0.95,
    participationRate: Math.round((solutionsCount / participantsCount) * 100),
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const userEmail = session.user?.email

    // Админ имеет доступ к статистике любого соревнования
    const isAdmin = userRole === 'admin' || userId === 'admin-1'
    const isPartner = userRole === 'partner' || userId === 'partner-1' || userEmail === 'partner@example.com'

    if (!isAdmin && !isPartner) {
      return NextResponse.json(
        { error: 'Доступ запрещен. Требуются права партнера или администратора.' },
        { status: 403 }
      )
    }

    const competitionId = params.id
    const competition = getCompetitionById(competitionId)
    if (!competition) {
      return NextResponse.json(
        { error: 'Конкурс не найден' },
        { status: 404 }
      )
    }

    // Партнер может смотреть только свои конкурсы; админ — любые
    if (!isAdmin) {
      const partnerId = userId === 'partner-1' ? 'partner-1' : userId
      if (competition.partnerId !== partnerId) {
        return NextResponse.json(
          { error: 'Доступ запрещен. Этот конкурс не принадлежит вам.' },
          { status: 403 }
        )
      }
    }

    // Получаем статистику
    const stats = getMockCompetitionStats(competitionId)

    return NextResponse.json({
      competition: {
        id: competition.id,
        title: competition.title,
        status: competition.status,
      },
      stats,
    })
  } catch (error) {
    console.error('Error fetching competition stats:', error)
    return NextResponse.json(
      { error: 'Error при загрузке статистики' },
      { status: 500 }
    )
  }
}
