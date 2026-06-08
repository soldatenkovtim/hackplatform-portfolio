import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { isRootAdminFromRequest } from '@/lib/require-root-admin'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000'
const USE_MOCK = process.env.USE_MOCK_SUBMISSIONS !== 'false' // По умолчанию используем mock

// Путь к файлу с решениями (для mock режима)
const SUBMISSIONS_FILE = dataPath('submissions.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

interface Submission {
  id: string
  competitionId: string
  competitionTitle: string
  userId: string
  userEmail: string
  userName: string
  title: string
  description: string
  comment?: string
  repositoryUrl?: string
  fileName: string
  fileSize: number
  status: 'pending' | 'evaluating' | 'evaluated' | 'error'
  score?: number
  feedback?: string
  createdAt: string
  updatedAt: string
}

interface SubmissionsData {
  submissions: Submission[]
}

// In-memory fallback
let inMemorySubmissions: SubmissionsData | null = null

function loadSubmissions(): SubmissionsData {
  if (!isFsAvailable) {
    if (!inMemorySubmissions) {
      inMemorySubmissions = { submissions: [] }
    }
    return inMemorySubmissions
  }

  try {
    const dataDir = path.dirname(SUBMISSIONS_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    
    if (fs.existsSync(SUBMISSIONS_FILE)) {
      const fileContent = fs.readFileSync(SUBMISSIONS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading submissions:', error)
  }
  
  return { submissions: [] }
}

function saveSubmissions(data: SubmissionsData) {
  if (!isFsAvailable) {
    inMemorySubmissions = data
    return
  }

  try {
    const dataDir = path.dirname(SUBMISSIONS_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(data, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving submissions:', error)
    inMemorySubmissions = data
  }
}

// GET - получить все решения
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const rootAdmin = await isRootAdminFromRequest(request)
    if (!session?.user && !rootAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const competitionId = searchParams.get('competition_id')
    const userId = searchParams.get('user_id')
    const status = searchParams.get('status')

    // Пробуем бэкенд, если не в mock режиме
    if (!USE_MOCK) {
      try {
        let url = `${BACKEND_URL}/api/v1/submissions`
        const params = new URLSearchParams()
        if (competitionId) params.append('competition_id', competitionId)
        if (userId) params.append('user_id', userId)
        if (status) params.append('status', status)
        
        if (params.toString()) {
          url += `?${params.toString()}`
        }

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          const data = await response.json()
          return NextResponse.json(data)
        }
      } catch {
        console.log('Backend not available, using mock data')
      }
    }

    // Mock реализация
    const data = loadSubmissions()
    let submissions = data.submissions

    if (competitionId) {
      submissions = submissions.filter(s => s.competitionId === competitionId)
    }
    if (userId) {
      submissions = submissions.filter(s => s.userId === userId)
    }
    if (status) {
      submissions = submissions.filter(s => s.status === status)
    }

    return NextResponse.json(submissions)
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    )
  }
}

// POST - создать новое решение
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    
    // Добавляем данные пользователя из сессии
    // Используем email как идентификатор (согласованно с participate API)
    const userEmail = session.user.email || ''
    const userId = userEmail
    const userName = session.user.name || 'User'

    // Пробуем бэкенд, если не в mock режиме
    if (!USE_MOCK) {
      try {
        formData.set('user_id', userId)
        formData.set('user_email', userEmail)
        formData.set('user_name', userName)

        const response = await fetch(`${BACKEND_URL}/api/v1/submissions`, {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const data = await response.json()
          return NextResponse.json(data, { status: 201 })
        }
      } catch {
        console.log('Backend not available, using mock implementation')
      }
    }

    // Mock реализация
    const file = formData.get('files') as File | null
    const competitionId = formData.get('competition_id') as string
    const competitionTitle = formData.get('competition_title') as string
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const comment = formData.get('comment') as string | null
    const repositoryUrl = formData.get('repository_url') as string | null

    if (!file || !competitionId || !title || !description) {
      return NextResponse.json(
        { error: 'Отсутствуют обязательные поля' },
        { status: 400 }
      )
    }

    const newSubmission: Submission = {
      id: `submission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      competitionId,
      competitionTitle: competitionTitle || 'Соревнование',
      userId,
      userEmail,
      userName,
      title,
      description,
      comment: comment || undefined,
      repositoryUrl: repositoryUrl || undefined,
      fileName: file.name,
      fileSize: file.size,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const data = loadSubmissions()
    data.submissions.push(newSubmission)
    saveSubmissions(data)

    return NextResponse.json(newSubmission, { status: 201 })
  } catch (error) {
    console.error('Error creating submission:', error)
    return NextResponse.json(
      { error: 'Failed to create submission' },
      { status: 500 }
    )
  }
}
