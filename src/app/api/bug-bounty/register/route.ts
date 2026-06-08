import { NextRequest, NextResponse } from 'next/server'
import { registerUnifiedAccount } from '@/lib/auth/unified-account'

export const dynamic = 'force-dynamic'

type Body = {
  participantKey?: string
  email?: string
  displayName?: string
  birthDate?: string
  phone?: string
  password?: string
  productSlug?: string
}

/** @deprecated Prefer POST /api/auth/sign-up — тот же unified-аккаунт. */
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
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    return NextResponse.json({
      success: true,
      email: result.profile.email,
      displayName: result.profile.displayName,
      phone: result.profile.phone,
      programEnrollment: result.profile.programEnrollment,
    })
  } catch (e) {
    console.error('[bug-bounty/register]', e)
    return NextResponse.json({ error: 'Не удалось сохранить данные' }, { status: 500 })
  }
}
