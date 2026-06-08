import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/shared/lib/db'
import { adminAccountScopeFromDb } from '@/shared/lib/bug-bounty/admin-account-scope'
import { resolveBugBountyAdminScope } from '@/shared/lib/bug-bounty/admin-auth'
import {
  BB_ADMIN_ACCOUNT_COOKIE_NAME,
  BB_ADMIN_COOKIE_NAME,
  createAdminAccountSessionToken,
  createAdminSessionToken,
  getAdminSessionCookieOptions,
  type AdminAccountScope,
} from '@/shared/lib/bug-bounty/admin-session-cookie'
import { ROOT_TOTP_ID, verifyTotpToken } from '@/shared/lib/bug-bounty/admin-totp'



export const dynamic = 'force-dynamic'
type Body = { code?: string }

/**
 * Подтверждение привязки 2FA: переносит pending → постоянный секрет и выдаёт полноценную cookie.
 */
export async function POST(request: NextRequest) {
  const resolved = await resolveBugBountyAdminScope(request, { allowPendingTotpSetup: true })
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  if (resolved.totpAccess !== 'totp_setup') {
    return NextResponse.json(
      { error: 'Подтверждение доступно только в режиме первичной настройки 2FA' },
      { status: 403 },
    )
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }
  const code = typeof body.code === 'string' ? body.code.trim() : ''
  if (!code) {
    return NextResponse.json({ error: 'Введите код из приложения' }, { status: 400 })
  }

  const cookieStore = await cookies()

  if (resolved.scope.kind === 'root') {
    const row = await prisma.bugBountyAdminRootSecurity.findUnique({
      where: { id: ROOT_TOTP_ID },
      select: { totpPendingSecret: true },
    })
    if (!row?.totpPendingSecret) {
      return NextResponse.json(
        { error: 'Сначала запросите QR-код на этой странице' },
        { status: 400 },
      )
    }
    if (!verifyTotpToken(row.totpPendingSecret, code)) {
      return NextResponse.json({ error: 'Неверный код' }, { status: 401 })
    }
    await prisma.bugBountyAdminRootSecurity.upsert({
      where: { id: ROOT_TOTP_ID },
      create: {
        id: ROOT_TOTP_ID,
        totpSecret: row.totpPendingSecret,
        totpPendingSecret: null,
      },
      update: { totpSecret: row.totpPendingSecret, totpPendingSecret: null },
    })
    const session = createAdminSessionToken('full')
    if (!session) {
      return NextResponse.json({ error: 'Не удалось выдать сессию' }, { status: 503 })
    }
    cookieStore.set(BB_ADMIN_COOKIE_NAME, session, getAdminSessionCookieOptions())
    return NextResponse.json({ ok: true })
  }

  if (!resolved.adminId) {
    return NextResponse.json({ error: 'Некорректная сессия' }, { status: 500 })
  }

  const acc = await prisma.bugBountyAdminAccount.findUnique({
    where: { id: resolved.adminId },
    select: {
      totpPendingSecret: true,
      totpSecret: true,
      scopeKind: true,
      productId: true,
      seasonId: true,
    },
  })
  if (!acc?.totpPendingSecret) {
    return NextResponse.json(
      { error: 'Сначала запросите QR-код на этой странице' },
      { status: 400 },
    )
  }
  if (acc.totpSecret && acc.totpSecret.length > 0) {
    return NextResponse.json({ error: '2FA уже включена' }, { status: 400 })
  }
  if (!verifyTotpToken(acc.totpPendingSecret, code)) {
    return NextResponse.json({ error: 'Неверный код' }, { status: 401 })
  }

  const scope = adminAccountScopeFromDb(acc)
  if (!scope) {
    return NextResponse.json({ error: 'Повреждённый scope учётки' }, { status: 500 })
  }

  await prisma.bugBountyAdminAccount.update({
    where: { id: resolved.adminId },
    data: { totpSecret: acc.totpPendingSecret, totpPendingSecret: null },
  })

  const session = createAdminAccountSessionToken({
    adminId: resolved.adminId,
    scope,
    access: 'full',
  })
  if (!session) {
    return NextResponse.json({ error: 'Не удалось выдать сессию' }, { status: 503 })
  }
  cookieStore.set(BB_ADMIN_ACCOUNT_COOKIE_NAME, session, getAdminSessionCookieOptions())
  return NextResponse.json({ ok: true })
}
