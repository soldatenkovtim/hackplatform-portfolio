import { NextRequest, NextResponse } from 'next/server'
import {
  buildAuthRateLimitKeyHashes,
  checkAuthRateLimit,
  clearAuthRateLimit,
  rateLimitJsonResponse,
  recordAuthFailure,
} from '@/shared/lib/auth-rate-limit'
import { signInUnifiedAccount } from '@/lib/auth/unified-account'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Body = {
  email?: string
  password?: string
  participantKey?: string
  productSlug?: string
}

/** Единый вход: платформа + багбаунти, один пароль. */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Body
    const email = body.email?.trim() ?? ''
    const password = body.password ?? ''
    const participantKey = body.participantKey?.trim() ?? ''

    const rateKeys = buildAuthRateLimitKeyHashes('bb_participant', request, email.toLowerCase())
    const throttle = await checkAuthRateLimit(rateKeys)
    if (!throttle.ok) {
      return NextResponse.json(rateLimitJsonResponse(throttle.retryAfterSec), {
        status: 429,
        headers: { 'Retry-After': String(throttle.retryAfterSec) },
      })
    }

    const result = await signInUnifiedAccount({
      email,
      password,
      participantKey,
      productSlug: body.productSlug,
    })

    if (!result.ok) {
      if (result.status === 401 || result.status === 404) {
        await recordAuthFailure(rateKeys, {
          countAccountBucket: result.status === 401,
        })
      }
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status: result.status },
      )
    }

    await clearAuthRateLimit(rateKeys)
    return NextResponse.json({
      success: true,
      ...result.profile,
    })
  } catch (e) {
    console.error('[auth/sign-in]', e)
    return NextResponse.json({ error: 'Не удалось войти' }, { status: 500 })
  }
}
