import { NextRequest, NextResponse } from 'next/server'
import { registerUnifiedAccount } from '@/lib/auth/unified-account'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Body = {
  email?: string
  password?: string
  displayName?: string
  birthDate?: string
  phone?: string
  participantKey?: string
  productSlug?: string
}

/** Единая регистрация HackPlatform (соревнования + багбаунти). */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Body
    const result = await registerUnifiedAccount({
      email: body.email ?? '',
      password: body.password ?? '',
      displayName: body.displayName ?? '',
      birthDate: body.birthDate ?? '',
      phone: body.phone ?? '',
      participantKey: body.participantKey ?? '',
      productSlug: body.productSlug,
    })

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, ...(result.code ? { code: result.code } : {}) },
        { status: result.status },
      )
    }

    return NextResponse.json({
      success: true,
      ...result.profile,
    })
  } catch (e) {
    console.error('[auth/sign-up]', e)
    return NextResponse.json({ error: 'Не удалось зарегистрироваться' }, { status: 500 })
  }
}
