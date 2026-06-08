import 'server-only'

import { createHash, randomBytes } from 'crypto'

const DEFAULT_TOKEN_TTL_MINUTES = 30

/** TTL ссылки сброса (minutes). Совпадает с текстом в письме (%%EXPIRY_HOURS%%), если не задан override в env. */
export function getBugBountyPasswordResetTtlMinutes(): number {
  const raw = process.env.BUG_BOUNTY_PASSWORD_RESET_TTL_MINUTES?.trim()
  if (raw) {
    const n = Number(raw)
    if (Number.isFinite(n) && n > 0) return Math.floor(n)
  }
  return DEFAULT_TOKEN_TTL_MINUTES
}

/**
 * Базовый URL для ссылок в письмах (сброс пароля). Иначе при вызове API с localhost в письме окажется localhost.
 * Coolify / dev: задайте `BUG_BOUNTY_PUBLIC_ORIGIN` or общий `NEXTAUTH_URL` (корень приложения, без пути).
 */
export function resolveBugBountyPublicOrigin(requestOrigin: string): string {
  const explicit =
    process.env.BUG_BOUNTY_PUBLIC_ORIGIN?.trim() || process.env.NEXTAUTH_URL?.trim()
  if (explicit) {
    return explicit.replace(/\/+$/, '')
  }
  return requestOrigin
}

function getPepper(): string {
  return process.env.BUG_BOUNTY_PASSWORD_RESET_PEPPER?.trim() || process.env.NEXTAUTH_SECRET || 'bb-reset-dev-pepper'
}

export function createPasswordResetToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url')
  const tokenHash = hashPasswordResetToken(token)
  return { token, tokenHash }
}

export function hashPasswordResetToken(token: string): string {
  return createHash('sha256').update(getPepper()).update('|').update(token).digest('hex')
}

export function passwordResetExpiresAt(now = new Date()): Date {
  return new Date(now.getTime() + getBugBountyPasswordResetTtlMinutes() * 60_000)
}
