import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { apiClient } from '@/lib/api-client'

// Проксирование запросов к Backend API
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходимо войти для добавления комментария' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Получаем ID пользователя из сессии
    const userId = (session.user as any).id || session.user.email || 'unknown'
    
    // Проксируем запрос к Backend
    // TODO: Передавать author_id в Backend (сейчас используется временное решение)
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/comments/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...body,
        author_id: userId, // Передаем ID пользователя в Backend
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: response.statusText }))
      return NextResponse.json(
        { error: error.detail || 'Error при создании комментария' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { error: 'Error при создании комментария' },
      { status: 500 }
    )
  }
}
