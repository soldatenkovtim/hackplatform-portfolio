import { NextRequest, NextResponse } from 'next/server'
import { getTakenUsernames } from '../mock-data'
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const username = searchParams.get('username')

    if (!username) {
      return NextResponse.json(
        { error: 'Username обязателен' },
        { status: 400 }
      )
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json({
        available: false,
        error: 'Username должен содержать только буквы, цифры и подчеркивания, от 3 до 20 символов'
      })
    }

    const profanityError = getProfanityRejectionReason(username, 'username')
    if (profanityError) {
      return NextResponse.json({
        available: false,
        error: profanityError,
      })
    }

    const takenUsernames = getTakenUsernames()
    const isAvailable = !takenUsernames.has(username.toLowerCase())

    return NextResponse.json({
      available: isAvailable,
      username: username.toLowerCase()
    })
  } catch (error) {
    console.error('Error checking username:', error)
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    )
  }
}
