import { NextRequest, NextResponse } from 'next/server'
import { Competition } from '@/entities/competition/types'
import { isCompetitionVisible } from '@/entities/competition/lib/competition-dates'
import { findCompetitionBySlugOrId } from '@/entities/competition/lib/competition-slug'
import { manualAlgoTradingSeed } from '@/entities/competition/model/manual-algo-trading'
import {
  canAccessCompetitionPreview,
  isPublicCompetitionListing,
} from '@/shared/lib/competition-preview'
import { ensureManualAlgoInStorage } from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'
import path from 'path'

const DATA_FILE = dataPath('competitions.json')
const PREVIEW_COMPETITION_ID_COOKIE = 'competition_preview_id'
const PREVIEW_COMPETITION_TOKEN_COOKIE = 'competition_preview_token'

// Проверяем доступность fs
const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

// Начальные данные соревнования (seed data)
const initialCompetitions: Competition[] = [
  manualAlgoTradingSeed,
  {
    id: '1',
    title: 'Алготрейдинг‑челлендж от HackPlatformа',
    description: 'Алготрейдинг‑челлендж от HackPlatformа — это практическое соревнование по разработке и тестированию торговых стратегий на реальных рыночных данных.\n\nУчастникам предстоит построить алгоритмическую стратегию, способную стабильно работать на исторических данных и показать конкурентный результат по заданным метрикам.\nФормат соревнования приближен к реальным условиям индустрии: финансовые временные ряды, ограничения по инфраструктуре и фокус на прикладной результат, а не академические метрики.\n\nСоревнование ориентировано на:\n\n- алготрейдеров и квантов\n- ML‑ и data‑специалистов\n- разработчиков, интересующихся финтехом\n\nЛучшие участники получат призы, публичное признание и возможность взаимодействия с индустриальными командами HackPlatformа.\n\n## Данные\n\nВ соревновании используются исторические рыночные данные, предоставленные HackPlatformом.\n\nВ датасет входят:\n\n- временные ряды цен (OHLC / сделки / стакан — в зависимости от трека),\n- вспомогательные признаки (объёмы, агрегированные индикаторы),\n- разделение на обучающую и тестовую выборки.\n\nДанные обезличены и подготовлены специально для соревнования, но сохраняют рыночную структуру и динамику, характерную для реальной торговли.\n\n📌 Использование внешних данных разрешено\n\n## Правила\n\nОсновные правила соревнования:\n\n- Участвовать можно индивидуально или в командах (если разрешено форматом).\n- Допускается ограниченное количество сабмитов в день.\n- Решения должны быть воспроизводимыми.\n- Запрещено использовать инсайдерскую информацию и данные, недоступные другим участникам.\n- Любые попытки манипуляции результатами приводят к дисквалификации.\n\nМетрика оценки, формат сабмита и технические требования подробно описаны в полном регламенте соревнования.\n\n📄 Участвуя в соревновании, вы соглашаетесь с правилами и условиями HackPlatformа.',
    shortDescription: 'Практическое соревнование по разработке и тестированию торговых стратегий на реальных рыночных данных',
    status: 'open',
    theme: 'Analytics',
    level: 'advanced',
    startDate: '2025-01-15',
    endDate: '2026-03-05',
    organizer: 'HackPlatform',
    prize: '200 000 рублей',
    participantsCount: 0,
    datasetUrl: '/datasets/hackplatform-challenge-mock.csv',
    imageUrl: '/competitions/finam-challenge.webp',
    iconUrl: '/competitions/unicorn.png',
    tags: ['алготрейдинг', 'финансы', 'трейдинг', 'стратегии', 'HackPlatform', 'OHLC', 'бэктестинг'],
    isHiring: true,
    category: 'algo',
    vacancies: [
      {
        id: '1',
        title: 'Стажер разработчика алгоритмических систем',
        description: 'Ищем стажера для работы над разработкой алгоритмических торговых систем. Отличная возможность для начинающих специалистов получить практический опыт в финтехе.',
        tags: ['Вакансия', 'Стажировка'],
        requirements: [
          'Базовые знания Python',
          'Понимание основ алгоритмической торговли',
          'Желание развиваться в области финтеха',
          'Готовность к обучению и работе в команде',
        ],
        responsibilities: [
          'Участие в разработке алгоритмических торговых систем',
          'Анализ и тестирование торговых стратегий',
          'Работа с финансовыми данными',
          'Изучение и применение современных подходов к алготрейдингу',
        ],
        conditions: [
          'Гибкий график работы',
          'Возможность удаленной работы',
          'Mentorство от опытных специалистов',
          'Перспектива трудоустройства по итогам стажировки',
          'Работа с реальными данными и системами',
        ],
        location: 'Москва / Удаленно',
        employmentType: 'full-time',
      },
    ],
  },
  {
    id: '1-algo',
    title: 'Алготрейдинг‑челлендж от HackPlatformа',
    description: 'Алготрейдинг‑челлендж от HackPlatformа — это практическое соревнование по разработке и тестированию торговых стратегий на реальных рыночных данных.\n\nУчастникам предстоит построить алгоритмическую стратегию, способную стабильно работать на исторических данных и показать конкурентный результат по заданным метрикам.\nФормат соревнования приближен к реальным условиям индустрии: финансовые временные ряды, ограничения по инфраструктуре и фокус на прикладной результат, а не академические метрики.\n\nСоревнование ориентировано на:\n\n- алготрейдеров и квантов\n- ML‑ и data‑специалистов\n- разработчиков, интересующихся финтехом\n\nЛучшие участники получат призы, публичное признание и возможность взаимодействия с индустриальными командами HackPlatformа.\n\n## Данные\n\nВ соревновании используются исторические рыночные данные, предоставленные HackPlatformом.\n\nВ датасет входят:\n\n- временные ряды цен (OHLC / сделки / стакан — в зависимости от трека),\n- вспомогательные признаки (объёмы, агрегированные индикаторы),\n- разделение на обучающую и тестовую выборки.\n\nДанные обезличены и подготовлены специально для соревнования, но сохраняют рыночную структуру и динамику, характерную для реальной торговли.\n\n📌 Использование внешних данных разрешено\n\n## Правила\n\nОсновные правила соревнования:\n\n- Участвовать можно индивидуально или в командах (если разрешено форматом).\n- Допускается ограниченное количество сабмитов в день.\n- Решения должны быть воспроизводимыми.\n- Запрещено использовать инсайдерскую информацию и данные, недоступные другим участникам.\n- Любые попытки манипуляции результатами приводят к дисквалификации.\n\nМетрика оценки, формат сабмита и технические требования подробно описаны в полном регламенте соревнования.\n\n📄 Участвуя в соревновании, вы соглашаетесь с правилами и условиями HackPlatformа.',
    shortDescription: 'Практическое соревнование по разработке и тестированию торговых стратегий на реальных рыночных данных',
    status: 'open',
    theme: 'Analytics',
    level: 'advanced',
    startDate: '2025-01-15',
    endDate: '2026-03-05',
    organizer: 'HackPlatform',
    prize: '200 000 рублей',
    participantsCount: 0,
    datasetUrl: '/datasets/hackplatform-challenge-mock.csv',
    imageUrl: '/competitions/finam-challenge.webp',
    iconUrl: '/competitions/unicorn.png',
    tags: ['алготрейдинг', 'финансы', 'трейдинг', 'стратегии', 'HackPlatform', 'OHLC', 'бэктестинг'],
    isHiring: true,
    category: 'algo',
    vacancies: [
      {
        id: '1',
        title: 'Стажер разработчика алгоритмических систем',
        description: 'Ищем стажера для работы над разработкой алгоритмических торговых систем. Отличная возможность для начинающих специалистов получить практический опыт в финтехе.',
        tags: ['Вакансия', 'Стажировка'],
        requirements: [
          'Базовые знания Python',
          'Понимание основ алгоритмической торговли',
          'Желание развиваться в области финтеха',
          'Готовность к обучению и работе в команде',
        ],
        responsibilities: [
          'Участие в разработке алгоритмических торговых систем',
          'Анализ и тестирование торговых стратегий',
          'Работа с финансовыми данными',
          'Изучение и применение современных подходов к алготрейдингу',
        ],
        conditions: [
          'Гибкий график работы',
          'Возможность удаленной работы',
          'Mentorство от опытных специалистов',
          'Перспектива трудоустройства по итогам стажировки',
          'Работа с реальными данными и системами',
        ],
        location: 'Москва / Удаленно',
        employmentType: 'full-time',
      },
    ],
  },
]

// Создаем директорию, если её нет
if (isFsAvailable) {
  const dataDir = path.dirname(DATA_FILE)
  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true })
    } catch (error) {
      console.warn('Could not create data directory:', error)
    }
  }
}

// In-memory fallback
let inMemoryCompetitions: Competition[] | null = null

// Инициализация файла с начальными данными, если его нет
function initializeCompetitionsFile(): void {
  if (!isFsAvailable) return

  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialCompetitions, null, 2), 'utf-8')
      console.log('Initialized competitions.json with seed data')
    }
  } catch (error) {
    console.error('Error initializing competitions file:', error)
  }
}

function loadCompetitions(): Competition[] {
  if (!isFsAvailable) {
    if (!inMemoryCompetitions) {
      inMemoryCompetitions = initialCompetitions
    }
    return inMemoryCompetitions
  }

  // Инициализируем файл, если его нет
  initializeCompetitionsFile()

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      const competitions = JSON.parse(fileContent)
      // Если файл существует и содержит данные, используем их
      if (Array.isArray(competitions) && competitions.length > 0) {
        return competitions
      }
    }
  } catch (error) {
    console.error('Error loading competitions:', error)
  }
  
  // Fallback на начальные данные, если файл не существует или пуст
  return initialCompetitions
}

// GET - получить все соревнования (публичный endpoint)
export async function GET(request: NextRequest) {
  try {
    const allCompetitions = ensureManualAlgoInStorage()
    const competitions = allCompetitions.filter(
      (c) => isPublicCompetitionListing(c) && isCompetitionVisible(c),
    )

    const previewCompetitionId = request.cookies.get(PREVIEW_COMPETITION_ID_COOKIE)?.value ?? null
    const previewToken = request.cookies.get(PREVIEW_COMPETITION_TOKEN_COOKIE)?.value ?? null
    const previewCandidate =
      previewCompetitionId && previewToken
        ? findCompetitionBySlugOrId(allCompetitions, previewCompetitionId)
        : null

    if (
      previewCandidate &&
      previewCandidate.status === 'preview' &&
      canAccessCompetitionPreview(previewCandidate, previewToken)
    ) {
      competitions.unshift({
        ...previewCandidate,
        // В списках показываем так, как будет после публикации.
        status: 'open',
        isPreview: true,
      } as Competition)
    }

    return NextResponse.json(competitions)
  } catch (error) {
    console.error('Error fetching competitions:', error)
    return NextResponse.json(
      { error: 'Error при загрузке соревнований' },
      { status: 500 }
    )
  }
}
