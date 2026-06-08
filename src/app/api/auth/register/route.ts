import { NextResponse } from 'next/server'
import { findUserByEmailAsync, createUserWithPasswordAsync } from '@/app/api/profile/mock-data'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, name, phone } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email обязателен' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    if (!normalizedEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Некорректный email' },
        { status: 400 }
      )
    }

    const existingUser = await findUserByEmailAsync(normalizedEmail)
    if (existingUser) {
      return NextResponse.json(
        { error: 'Пользователь с таким email уже зарегистрирован' },
        { status: 409 }
      )
    }

    // Create user without password - password will be set after email verification
    const { id, user } = await createUserWithPasswordAsync(
      normalizedEmail,
      undefined,
      name,
      phone
    )

    return NextResponse.json({
      success: true,
      user: {
        id: id,
        email: user.email,
        name: user.name,
        username: user.username,
      }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Error при регистрации' },
      { status: 500 }
    )
  }
}
