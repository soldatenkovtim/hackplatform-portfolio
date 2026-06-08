import { NextResponse } from 'next/server'
import { findUserByEmail, setMockUser, getMockUsers } from '@/app/api/profile/mock-data'

export interface UserPreferences {
  categories: string[]
  level: string
  interests: string[]
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, preferences } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email обязателен' },
        { status: 400 }
      )
    }

    if (!preferences) {
      return NextResponse.json(
        { error: 'Предпочтения обязательны' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const user = findUserByEmail(normalizedEmail)

    if (!user) {
      return NextResponse.json(
        { error: 'Пользователь не найден' },
        { status: 404 }
      )
    }

    const updatedUser = {
      ...user,
      preferences: {
        competitionInterests: preferences.interests || ['all'],
        ...(preferences.categories && { competitionCategories: preferences.categories }),
        ...(preferences.level && { skillLevel: preferences.level }),
      },
      onboardingCompleted: true,
      onboardingCompletedAt: new Date().toISOString(),
    }

    setMockUser(user.id, updatedUser)

    return NextResponse.json({
      success: true,
      message: 'Предпочтения сохранены',
      preferences: updatedUser.preferences,
    })

  } catch (error) {
    console.error('Error saving preferences:', error)
    return NextResponse.json(
      { error: 'Error при сохранении предпочтений' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { error: 'Email обязателен' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const user = findUserByEmail(normalizedEmail)

    if (!user) {
      return NextResponse.json(
        { error: 'Пользователь не найден' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      preferences: user.preferences || null,
      onboardingCompleted: user.onboardingCompleted || false,
    })

  } catch (error) {
    console.error('Error getting preferences:', error)
    return NextResponse.json(
      { error: 'Error при получении предпочтений' },
      { status: 500 }
    )
  }
}
