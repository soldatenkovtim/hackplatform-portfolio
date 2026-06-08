import { NextRequest, NextResponse } from 'next/server'
import {
  buildAuthRateLimitKeyHashes,
  checkAuthRateLimit,
  rateLimitJsonResponse,
  recordAuthFailure,
} from '@/shared/lib/auth-rate-limit'
import { prisma } from '@/shared/lib/db'
import { validateEmail } from '@/shared/lib/validation'
import {
  createPasswordResetToken,
  passwordResetExpiresAt,
  resolveBugBountyPublicOrigin,
} from '@/shared/lib/bug-bounty/password-reset'
import { sendBugBountyPasswordResetEmail } from '@/shared/lib/bug-bounty/dashamail'



export const dynamic = 'force-dynamic'
type Body = {
  email?: string
  productSlug?: string
}

const DEFAULT_PRODUCT_SLUG = 'core-platform'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Body
    const emailRaw = body.email?.trim() ?? ''
    const productSlugRaw = body.productSlug?.trim() ?? ''

    const emailValidation = validateEmail(emailRaw)
    if (!emailValidation.isValid) {
      return NextResponse.json(
        { error: emailValidation.error ?? 'Укажите корректную почту' },
        { status: 400 },
      )
    }

    const rateKeys = buildAuthRateLimitKeyHashes(
      'bb_participant',
      request,
      emailRaw.toLowerCase(),
    )
    const throttle = await checkAuthRateLimit(rateKeys)
    if (!throttle.ok) {
      return NextResponse.json(rateLimitJsonResponse(throttle.retryAfterSec), {
        status: 429,
        headers: { 'Retry-After': String(throttle.retryAfterSec) },
      })
    }

    const email = emailRaw.toLowerCase()
    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { email },
      select: { id: true, email: true },
    })

    if (!participant) {
      await recordAuthFailure(rateKeys, { countAccountBucket: false })
      return NextResponse.json({
        success: true,
        message:
          'Если почта зарегистрирована, мы отправим ссылку для восстановления пароля.',
      })
    }

    const productSlug = productSlugRaw || DEFAULT_PRODUCT_SLUG

    const { token, tokenHash } = createPasswordResetToken()
    const expiresAt = passwordResetExpiresAt()
    const publicOrigin = resolveBugBountyPublicOrigin(request.nextUrl.origin)
    const resetUrl = new URL(`/bugbounty/${productSlug}`, publicOrigin)
    resetUrl.searchParams.set('bbAuth', '1')
    resetUrl.searchParams.set('authTab', 'login')
    resetUrl.searchParams.set('resetToken', token)

    await prisma.$transaction(async (tx) => {
      await tx.bugBountyPasswordResetToken.deleteMany({
        where: {
          OR: [{ expiresAt: { lte: new Date() } }, { usedAt: { not: null } }],
        },
      })
      await tx.bugBountyPasswordResetToken.create({
        data: {
          participantId: participant.id,
          tokenHash,
          expiresAt,
        },
      })
    })

    await sendBugBountyPasswordResetEmail({
      to: participant.email,
      resetUrl: resetUrl.toString(),
    })

    return NextResponse.json({
      success: true,
      message:
        'Если почта зарегистрирована, мы отправим ссылку для восстановления пароля.',
    })
  } catch (e) {
    console.error('[bug-bounty/password-reset/request]', e)
    return NextResponse.json(
      { error: 'Не удалось отправить ссылку для восстановления' },
      { status: 500 },
    )
  }
}
