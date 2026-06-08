import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  buildAuthRateLimitKeyHashes,
  checkAuthRateLimit,
  clearAuthRateLimit,
  rateLimitJsonResponse,
  recordAuthFailure,
} from '@/shared/lib/auth-rate-limit'
import { prisma } from '@/shared/lib/db'
import { getBugBountyAdminToken } from '@/shared/lib/bug-bounty/admin-auth'
import {
  BB_ADMIN_ACCOUNT_COOKIE_NAME,
  BB_ADMIN_COOKIE_NAME,
  createAdminAccountSessionToken,
  createAdminSessionToken,
  getAdminSessionCookieOptions,
  type AdminAccountScope,
} from '@/shared/lib/bug-bounty/admin-session-cookie'
import { ROOT_TOTP_ID, verifyTotpToken } from '@/shared/lib/bug-bounty/admin-totp'
import { adminAccountScopeFromDb } from '@/shared/lib/bug-bounty/admin-account-scope'
import { verifyPassword } from '@/shared/lib/bug-bounty/password'



export const dynamic = 'force-dynamic'
type Body = {
  /** Корневой вход: env-токен. */
  token?: string
  /** Код TOTP, если для корня или учётки уже включён 2FA. */
  totpCode?: string
  /** Дочерний вход: логин из BugBountyAdminAccount. */
  login?: string
  password?: string
}

/**
 * Единая точка входа: корневой env-токен (+ 2FA при необходимости) или логин/пароль дочерней учётки (+ 2FA).
 */
export async function POST(request: NextRequest) {
  const expected = getBugBountyAdminToken()
  if (!expected) {
    return NextResponse.json(
      { error: 'Модерация не настроена на сервере' },
      { status: 503 },
    )
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const cookieStore = await cookies()
  const totpCodeRaw = typeof body.totpCode === 'string' ? body.totpCode.trim() : ''

  if (typeof body.token === 'string' && body.token.trim().length > 0) {
    const tokenKeys = buildAuthRateLimitKeyHashes('bb_admin', request, '')
    const tokenThrottle = await checkAuthRateLimit(tokenKeys)
    if (!tokenThrottle.ok) {
      return NextResponse.json(rateLimitJsonResponse(tokenThrottle.retryAfterSec), {
        status: 429,
        headers: { 'Retry-After': String(tokenThrottle.retryAfterSec) },
      })
    }

    const token = body.token.trim()
    if (token !== expected) {
      await recordAuthFailure(tokenKeys, { countAccountBucket: false })
      return NextResponse.json({ error: 'Неверный токен' }, { status: 401 })
    }

    const rootSec = await prisma.bugBountyAdminRootSecurity.findUnique({
      where: { id: ROOT_TOTP_ID },
      select: { totpSecret: true },
    })
    const hasTotp = Boolean(rootSec?.totpSecret && rootSec.totpSecret.length > 0)

    if (hasTotp) {
      if (!totpCodeRaw) {
        return NextResponse.json(
          {
            error: 'Введите шестизначный код из приложения-аутентификатора',
            code: 'TOTP_REQUIRED',
          },
          { status: 401 },
        )
      }
      if (!verifyTotpToken(rootSec!.totpSecret!, totpCodeRaw)) {
        await recordAuthFailure(tokenKeys, { countAccountBucket: false })
        return NextResponse.json({ error: 'Неверный код 2FA' }, { status: 401 })
      }
    }

    const sessionAccess = hasTotp ? ('full' as const) : ('totp_setup' as const)
    if (!hasTotp) {
      await prisma.bugBountyAdminRootSecurity.upsert({
        where: { id: ROOT_TOTP_ID },
        create: { id: ROOT_TOTP_ID },
        update: {},
      })
    }
    const session = createAdminSessionToken(sessionAccess)
    if (!session) {
      return NextResponse.json({ error: 'Не удалось выдать сессию' }, { status: 503 })
    }
    cookieStore.set(BB_ADMIN_COOKIE_NAME, session, getAdminSessionCookieOptions())
    await clearAuthRateLimit(tokenKeys)
    return NextResponse.json({
      ok: true,
      scope: { kind: 'root' },
      totpAccess: sessionAccess,
    })
  }

  const login = body.login?.trim() ?? ''
  const password = body.password ?? ''
  if (!login || !password) {
    return NextResponse.json(
      { error: 'Введите логин и пароль или корневой токен' },
      { status: 400 },
    )
  }

  const passwordKeys = buildAuthRateLimitKeyHashes('bb_admin', request, login.toLowerCase())
  const passThrottle = await checkAuthRateLimit(passwordKeys)
  if (!passThrottle.ok) {
    return NextResponse.json(rateLimitJsonResponse(passThrottle.retryAfterSec), {
      status: 429,
      headers: { 'Retry-After': String(passThrottle.retryAfterSec) },
    })
  }

  const account = await prisma.bugBountyAdminAccount.findUnique({
    where: { login: login.toLowerCase() },
    select: {
      id: true,
      passwordHash: true,
      scopeKind: true,
      productId: true,
      seasonId: true,
      totpSecret: true,
    },
  })

  if (!account) {
    await recordAuthFailure(passwordKeys, { countAccountBucket: false })
    return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 })
  }

  const passOk = await verifyPassword(password, account.passwordHash)
  if (!passOk) {
    await recordAuthFailure(passwordKeys)
    return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 })
  }

  const hasTotp = Boolean(account.totpSecret && account.totpSecret.length > 0)
  if (hasTotp) {
    if (!totpCodeRaw) {
      return NextResponse.json(
        {
          error: 'Введите шестизначный код из приложения-аутентификатора',
          code: 'TOTP_REQUIRED',
        },
        { status: 401 },
      )
    }
    if (!verifyTotpToken(account.totpSecret!, totpCodeRaw)) {
      await recordAuthFailure(passwordKeys)
      return NextResponse.json({ error: 'Неверный код 2FA' }, { status: 401 })
    }
  }

  const scope = adminAccountScopeFromDb(account)
  if (!scope) {
    return NextResponse.json(
      { error: 'У этой учётки повреждён scope, обратитесь к корневому админу' },
      { status: 500 },
    )
  }

  const sessionAccess = hasTotp ? ('full' as const) : ('totp_setup' as const)
  const session = createAdminAccountSessionToken({
    adminId: account.id,
    scope,
    access: sessionAccess,
  })
  if (!session) {
    return NextResponse.json({ error: 'Не удалось выдать сессию' }, { status: 503 })
  }

  cookieStore.set(BB_ADMIN_ACCOUNT_COOKIE_NAME, session, getAdminSessionCookieOptions())

  await prisma.bugBountyAdminAccount.update({
    where: { id: account.id },
    data: { lastLoginAt: new Date() },
  })

  await clearAuthRateLimit(passwordKeys)

  const scopeJson =
    scope.kind === 'DESIGNER'
      ? { kind: 'designer' as const }
      : scope.kind === 'COMPETITION'
        ? { kind: 'competition' as const }
        : { kind: 'product' as const, productId: scope.productId }

  return NextResponse.json({
    ok: true,
    scope: scopeJson,
    totpAccess: sessionAccess,
  })
}
