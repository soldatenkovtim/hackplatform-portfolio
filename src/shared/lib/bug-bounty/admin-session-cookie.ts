import { createHmac, timingSafeEqual } from 'crypto'

/**
 * Cookie корневой админ-сессии. Подписывается секретом из того же env, что и вход в модерацию
 * (см. `getBugBountyAdminToken`: по умолчанию BUG_BOUNTY_EXPORT_TOKEN).
 */
export const BB_ADMIN_COOKIE_NAME = 'bb_admin_sess'

/**
 * Cookie дочерних админов (продуктовых и сезонных).
 * Подписывается отдельным секретом BUG_BOUNTY_ADMIN_SESSION_SECRET, а внутри payload —
 * adminId + scope. На verify дополнительно сверяем adminId с базой, чтобы
 * удаление учётки в UI отзывало сессию мгновенно.
 *
 * Хранится отдельно от корневой cookie, чтобы logout у дочернего админа
 * не сбрасывал root-сессию (и наоборот).
 */
export const BB_ADMIN_ACCOUNT_COOKIE_NAME = 'bb_admin_acc_sess'

const COOKIE_MAX_AGE_SEC = 7 * 24 * 60 * 60

function rootTokenFromEnv(): string | null {
  const exp = process.env.BUG_BOUNTY_EXPORT_TOKEN?.trim()
  if (exp && exp.length > 0) return exp
  const admin = process.env.BUG_BOUNTY_ADMIN_TOKEN?.trim()
  if (admin && admin.length > 0) return admin
  return null
}

function rootSigningKey(): string | null {
  const t = rootTokenFromEnv()
  return t ? `${t}\x00bb-admin-sess-v1` : null
}

function accountSigningKey(): string | null {
  // Базовый секрет берём из отдельной переменной; если она не задана, оппортунистически
  // деривируем из root-токена: это не идеально, но даёт работающий продакшн без правок env
  // в момент перехода на иерархию. Менять между деплоями нежелательно (инвалидирует сессии).
  const explicit = process.env.BUG_BOUNTY_ADMIN_SESSION_SECRET?.trim()
  if (explicit) return `${explicit}\x00bb-admin-acc-sess-v1`
  const fallback = rootTokenFromEnv()
  return fallback ? `${fallback}\x00bb-admin-acc-sess-v1` : null
}

export type AdminAccountScope =
  | { kind: 'PRODUCT'; productId: string }
  /** Устаревший cookie; при чтении приводится к PRODUCT. */
  | { kind: 'SEASON'; productId: string; seasonId: string }
  | { kind: 'DESIGNER' }
  | { kind: 'COMPETITION' }

type RootSessionPayloadV1 = { exp: number; v: 1 }

type RootSessionPayloadV2 = { exp: number; v: 2; access: 'totp_setup' | 'full' }

type AccountSessionPayloadV1 = {
  exp: number
  v: 1
  adminId: string
  scope: AdminAccountScope
}

type AccountSessionPayloadV2 = {
  exp: number
  v: 2
  adminId: string
  scope: AdminAccountScope
  access: 'totp_setup' | 'full'
}

function encodeBase64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url')
}

function decodeBase64UrlJson<T>(payload: string): T | null {
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

function sign(secret: string, payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

function verifySig(secret: string, token: string): string | null {
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = sign(secret, payload)
  if (sig.length !== expected.length) return null
  try {
    if (!timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'))) return null
  } catch {
    return null
  }
  return payload
}

export type ParsedRootAdminSession =
  | { version: 1; access: 'full' }
  | { version: 2; access: 'totp_setup' | 'full' }

export function createAdminSessionToken(access: 'totp_setup' | 'full'): string | null {
  const secret = rootSigningKey()
  if (!secret) return null
  const payload: RootSessionPayloadV2 = {
    exp: Math.floor(Date.now() / 1000) + COOKIE_MAX_AGE_SEC,
    v: 2,
    access,
  }
  const encoded = encodeBase64UrlJson(payload)
  return `${encoded}.${sign(secret, encoded)}`
}

export function parseRootAdminSession(token: string | undefined | null): ParsedRootAdminSession | null {
  if (!token) return null
  const secret = rootSigningKey()
  if (!secret) return null
  const payload = verifySig(secret, token)
  if (!payload) return null
  const data = decodeBase64UrlJson<RootSessionPayloadV1 | RootSessionPayloadV2>(payload)
  if (!data || typeof data.exp !== 'number') return null
  if (data.exp < Math.floor(Date.now() / 1000)) return null
  if (data.v === 1) {
    return { version: 1, access: 'full' }
  }
  if (data.v === 2 && (data.access === 'totp_setup' || data.access === 'full')) {
    return { version: 2, access: data.access }
  }
  return null
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  return parseRootAdminSession(token) !== null
}

export function createAdminAccountSessionToken(args: {
  adminId: string
  scope: AdminAccountScope
  access: 'totp_setup' | 'full'
}): string | null {
  const secret = accountSigningKey()
  if (!secret) return null
  const payload: AccountSessionPayloadV2 = {
    exp: Math.floor(Date.now() / 1000) + COOKIE_MAX_AGE_SEC,
    v: 2,
    adminId: args.adminId,
    scope: args.scope,
    access: args.access,
  }
  const encoded = encodeBase64UrlJson(payload)
  return `${encoded}.${sign(secret, encoded)}`
}

export type ParsedAdminAccountSession = {
  adminId: string
  scope: AdminAccountScope
  version: 1 | 2
  access: 'totp_setup' | 'full'
}

export function parseAdminAccountSessionToken(
  token: string | undefined | null,
): ParsedAdminAccountSession | null {
  if (!token) return null
  const secret = accountSigningKey()
  if (!secret) return null
  const payload = verifySig(secret, token)
  if (!payload) return null
  const data = decodeBase64UrlJson<AccountSessionPayloadV1 | AccountSessionPayloadV2>(payload)
  if (!data || typeof data.exp !== 'number') return null
  if (data.exp < Math.floor(Date.now() / 1000)) return null
  if (typeof data.adminId !== 'string' || data.adminId.length === 0) return null
  const s = data.scope
  if (
    !s ||
    (s.kind !== 'PRODUCT' &&
      s.kind !== 'SEASON' &&
      s.kind !== 'DESIGNER' &&
      s.kind !== 'COMPETITION')
  ) {
    return null
  }
  if (s.kind === 'PRODUCT' && typeof s.productId !== 'string') return null
  if (
    s.kind === 'SEASON' &&
    (typeof s.productId !== 'string' || typeof s.seasonId !== 'string')
  ) {
    return null
  }
  const scope: AdminAccountScope =
    s.kind === 'SEASON' ? { kind: 'PRODUCT', productId: s.productId } : s
  if (data.v === 1) {
    return { adminId: data.adminId, scope, version: 1, access: 'full' }
  }
  if (data.v === 2 && (data.access === 'totp_setup' || data.access === 'full')) {
    return { adminId: data.adminId, scope, version: 2, access: data.access }
  }
  return null
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE_SEC,
  }
}
