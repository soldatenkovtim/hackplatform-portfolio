import { type NextRequest } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { adminAccountScopeFromDb } from '@/shared/lib/bug-bounty/admin-account-scope'
import {
  BB_ADMIN_ACCOUNT_COOKIE_NAME,
  BB_ADMIN_COOKIE_NAME,
  parseAdminAccountSessionToken,
  parseRootAdminSession,
  type AdminAccountScope,
} from '@/shared/lib/bug-bounty/admin-session-cookie'
import { ROOT_TOTP_ID } from '@/shared/lib/bug-bounty/admin-totp'

/**
 * Секрет для корневого входа в модерацию.
 * По умолчанию достаточно **BUG_BOUNTY_EXPORT_TOKEN** (как раньше).
 * **BUG_BOUNTY_ADMIN_TOKEN** — опционально, если нужен отдельный секрет только для админки (экспорт остаётся на EXPORT).
 */
export function getBugBountyAdminToken(): string | null {
  const exp = process.env.BUG_BOUNTY_EXPORT_TOKEN?.trim()
  if (exp && exp.length > 0) return exp
  const admin = process.env.BUG_BOUNTY_ADMIN_TOKEN?.trim()
  if (admin && admin.length > 0) return admin
  return null
}

async function getRootSecuritySnapshot(): Promise<{
  totpEnabled: boolean
  rowExists: boolean
}> {
  const row = await prisma.bugBountyAdminRootSecurity.findUnique({
    where: { id: ROOT_TOTP_ID },
    select: { id: true, totpSecret: true },
  })
  return {
    totpEnabled: Boolean(row?.totpSecret && row.totpSecret.length > 0),
    rowExists: Boolean(row),
  }
}

/**
 * Старый хелпер: только корневая сессия с полным доступом (не этап привязки 2FA).
 */
export async function verifyBugBountyAdmin(
  request: NextRequest,
): Promise<
  | { ok: true }
  | { ok: false; status: number; body: { error: string; code?: string } }
> {
  const resolved = await resolveBugBountyAdminScope(request)
  if (!resolved.ok) return resolved
  if (resolved.scope.kind !== 'root') {
    return { ok: false, status: 403, body: { error: 'Недоступно' } }
  }
  if (resolved.totpAccess === 'totp_setup') {
    return {
      ok: false,
      status: 403,
      body: {
        error: 'Завершите настройку двухфакторной аутентификации',
        code: 'TOTP_SETUP_REQUIRED',
      },
    }
  }
  return { ok: true }
}

export type BugBountyAdminScope =
  | { kind: 'root' }
  | { kind: 'product'; productId: string }
  | { kind: 'season'; productId: string; seasonId: string }
  | { kind: 'designer' }
  | { kind: 'competition' }

/** Модерация багбаунти (репорты, продукты, participants BB). */
export function isBugBountyModerationScope(scope: BugBountyAdminScope): boolean {
  return scope.kind === 'root' || scope.kind === 'product' || scope.kind === 'season'
}

export type ResolvedScope =
  | {
      ok: true
      scope: BugBountyAdminScope
      adminId: string | null
      totpAccess: 'full' | 'totp_setup'
    }
  | { ok: false; status: number; body: { error: string; code?: string } }

/**
 * Разбирает админ-сессию и возвращает scope.
 *
 * `allowPendingTotpSetup`: для `/session`, `/totp/*`, `logout` — пока 2FA не привязан,
 * сессия в режиме `totp_setup` всё ещё «ok», но с `totpAccess: 'totp_setup'`.
 * Остальные API вызывают без флага и получают 403, пока пользователь не завершит привязку.
 *
 * Если у корня в БД включён TOTP, query/header с сырым env-токеном больше не дают root
 * (нужен вход через POST /login с кодом из приложения и cookie-сессия).
 */
/** BB-модерация: root / product / season (не дизайнер и не админ competitions). */
export async function resolveBugBountyModerationScope(
  request: NextRequest,
  options: { allowPendingTotpSetup?: boolean } = {},
): Promise<ResolvedScope> {
  const resolved = await resolveBugBountyAdminScope(request, options)
  if (!resolved.ok) return resolved
  if (!isBugBountyModerationScope(resolved.scope)) {
    return { ok: false, status: 403, body: { error: 'Недоступно' } }
  }
  return resolved
}

export async function resolveBugBountyAdminScope(
  request: NextRequest,
  options: { allowPendingTotpSetup?: boolean } = {},
): Promise<ResolvedScope> {
  const allowPending = options.allowPendingTotpSetup === true
  const expected = getBugBountyAdminToken()
  if (!expected) {
    return {
      ok: false,
      status: 503,
      body: {
        error: 'Модерация не настроена: задайте BUG_BOUNTY_EXPORT_TOKEN в окружении сервера',
      },
    }
  }

  const rootSec = await getRootSecuritySnapshot()
  const rootTotpOn = rootSec.totpEnabled

  const rootCookie = request.cookies.get(BB_ADMIN_COOKIE_NAME)?.value
  const rootParsed = parseRootAdminSession(rootCookie)
  if (rootParsed) {
    if (rootParsed.version === 1 && rootTotpOn) {
      /* cookie старого формата при включённом 2FA — считаем недействительной */
    } else {
      const access =
        rootParsed.version === 1 ? ('full' as const) : rootParsed.access
      if (rootTotpOn && access === 'totp_setup') {
        /* секрет уже в БД, а cookie ещё «до привязки» — не пускаем */
      } else {
        if (access === 'totp_setup' && !allowPending) {
          return {
            ok: false,
            status: 403,
            body: {
              error: 'Завершите настройку двухфакторной аутентификации',
              code: 'TOTP_SETUP_REQUIRED',
            },
          }
        }
        return {
          ok: true,
          scope: { kind: 'root' },
          adminId: null,
          totpAccess: access,
        }
      }
    }
  }

  const fromQuery = request.nextUrl.searchParams.get('token')?.trim()
  const fromHeader = request.headers.get('x-bug-bounty-admin-token')?.trim()
  const provided = fromQuery || fromHeader
  if (provided && provided === expected) {
    if (rootTotpOn) {
      return {
        ok: false,
        status: 403,
        body: {
          error: 'С включённым 2FA войдите через форму логина с кодом из приложения',
          code: 'TOTP_REQUIRED',
        },
      }
    }
    if (rootSec.rowExists) {
      return {
        ok: false,
        status: 403,
        body: {
          error:
            'Корневой доступ по токену в URL or заголовке отключён после первого входа в эту базу. Используйте форму логина.',
          code: 'RAW_TOKEN_DISABLED',
        },
      }
    }
    return {
      ok: true,
      scope: { kind: 'root' },
      adminId: null,
      totpAccess: 'full',
    }
  }

  const accountCookie = request.cookies.get(BB_ADMIN_ACCOUNT_COOKIE_NAME)?.value
  const parsed = parseAdminAccountSessionToken(accountCookie)
  if (parsed) {
    const account = await prisma.bugBountyAdminAccount.findUnique({
      where: { id: parsed.adminId },
      select: {
        id: true,
        scopeKind: true,
        productId: true,
        seasonId: true,
        totpSecret: true,
      },
    })
    const accTotpOn = Boolean(account?.totpSecret && account.totpSecret.length > 0)
    if (parsed.version === 1 && accTotpOn) {
      /* старая cookie при включённом 2FA для учётки */
    } else if (account && scopesMatch(account, parsed.scope)) {
      const access = parsed.version === 1 ? ('full' as const) : parsed.access
      if (accTotpOn && access === 'totp_setup') {
        /* несогласованное состояние */
      } else {
        if (access === 'totp_setup' && !allowPending) {
          return {
            ok: false,
            status: 403,
            body: {
              error: 'Завершите настройку двухфакторной аутентификации',
              code: 'TOTP_SETUP_REQUIRED',
            },
          }
        }
        const accountScope = adminAccountScopeFromDb(account)
        if (accountScope?.kind === 'PRODUCT') {
          return {
            ok: true,
            scope: { kind: 'product', productId: accountScope.productId },
            adminId: account.id,
            totpAccess: access,
          }
        }
        if (accountScope?.kind === 'COMPETITION') {
          return {
            ok: true,
            scope: { kind: 'competition' },
            adminId: account.id,
            totpAccess: access,
          }
        }
        if (accountScope?.kind === 'DESIGNER') {
          return {
            ok: true,
            scope: { kind: 'designer' },
            adminId: account.id,
            totpAccess: access,
          }
        }
      }
    }
  }

  return { ok: false, status: 403, body: { error: 'Недоступно' } }
}

function scopesMatch(
  account: { scopeKind: string; productId: string | null; seasonId: string | null },
  cookieScope: AdminAccountScope,
): boolean {
  const dbScope = adminAccountScopeFromDb(account)
  if (!dbScope) return false
  if (dbScope.kind === 'DESIGNER' && cookieScope.kind === 'DESIGNER') return true
  if (dbScope.kind === 'COMPETITION' && cookieScope.kind === 'COMPETITION') return true
  if (dbScope.kind === 'PRODUCT' && cookieScope.kind === 'PRODUCT') {
    return dbScope.productId === cookieScope.productId
  }
  return false
}

export function scopeAllows(
  scope: BugBountyAdminScope,
  required: { productId?: string | null; seasonId?: string | null },
): boolean {
  if (scope.kind === 'root') return true
  if (scope.kind === 'designer' || scope.kind === 'competition') return false
  if (scope.kind === 'product') {
    if (required.productId && required.productId !== scope.productId) return false
    return true
  }
  if (required.seasonId && required.seasonId !== scope.seasonId) return false
  if (required.productId && required.productId !== scope.productId) return false
  return true
}

export function reportScopeWhere(scope: BugBountyAdminScope): {
  productId?: string
  seasonId?: string
} {
  if (scope.kind === 'season') return { seasonId: scope.seasonId }
  if (scope.kind === 'product') return { productId: scope.productId }
  return {}
}

export type AdminListingDataScopeResult =
  | { ok: true; dataScope: BugBountyAdminScope }
  | { ok: false; status: number; body: { error: string } }

/**
 * Область данных для списков (participants, stats): корень на `/admin/bug-bounty/[slug]`
 * передаёт `productId` в query — иначе API видит только `kind: 'root'` и отдаёт всё сразу.
 * Репорты уже учитывали `productId` в query; здесь то же для membership/агрегатов.
 */
export async function resolveAdminListingDataScope(
  request: NextRequest,
  authScope: BugBountyAdminScope,
): Promise<AdminListingDataScopeResult> {
  const productIdQ = request.nextUrl.searchParams.get('productId')?.trim()

  if (authScope.kind === 'root') {
    if (!productIdQ) return { ok: true, dataScope: authScope }
    const row = await prisma.bugBountyProduct.findUnique({
      where: { id: productIdQ },
      select: { id: true },
    })
    if (!row) return { ok: false, status: 400, body: { error: 'Неизвестный продукт' } }
    return { ok: true, dataScope: { kind: 'product', productId: row.id } }
  }

  if (authScope.kind === 'designer' || authScope.kind === 'competition') {
    return { ok: false, status: 403, body: { error: 'Недоступно' } }
  }

  if (authScope.kind === 'product') {
    if (productIdQ && productIdQ !== authScope.productId) {
      return { ok: false, status: 403, body: { error: 'Нет доступа к продукту' } }
    }
    return { ok: true, dataScope: authScope }
  }

  if (productIdQ && productIdQ !== authScope.productId) {
    return { ok: false, status: 403, body: { error: 'Нет доступа к продукту' } }
  }
  return { ok: true, dataScope: authScope }
}

export function describeScope(scope: BugBountyAdminScope): {
  kind: BugBountyAdminScope['kind']
  productId?: string
  seasonId?: string
} {
  if (scope.kind === 'root') return { kind: 'root' }
  if (scope.kind === 'designer') return { kind: 'designer' }
  if (scope.kind === 'competition') return { kind: 'competition' }
  if (scope.kind === 'product') return { kind: 'product', productId: scope.productId }
  return { kind: 'season', productId: scope.productId, seasonId: scope.seasonId }
}
