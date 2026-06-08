import 'server-only'

import { createHash } from 'crypto'
import type { Prisma } from '@prisma/client'
import type { NextRequest } from 'next/server'
import { prisma } from '@/shared/lib/db'

const CLIENT_FP_HEADER = 'x-client-fingerprint'

function readPositiveInt(value: string | undefined, fallback: number): number {
  if (value == null || value === '') return fallback
  const n = parseInt(value, 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function getConfig() {
  const maxFailures = readPositiveInt(process.env.AUTH_RL_MAX_FAILURES, 8)
  const baseBlockMinutes = readPositiveInt(process.env.AUTH_RL_BASE_BLOCK_MINUTES, 10)
  const maxBlockMinutes = readPositiveInt(process.env.AUTH_RL_MAX_BLOCK_MINUTES, 24 * 60)
  const pepper =
    process.env.AUTH_RL_PEPPER || process.env.NEXTAUTH_SECRET || 'auth-rl-dev-pepper'
  return {
    maxFailures: Math.min(Math.max(maxFailures, 5), 20),
    baseBlockMinutes: Math.min(Math.max(baseBlockMinutes, 5), 15),
    maxBlockMinutes: Math.max(maxBlockMinutes, baseBlockMinutes),
    pepper,
  }
}

export function getClientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first.slice(0, 128)
  }
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp.slice(0, 128)
  const cf = request.headers.get('cf-connecting-ip')?.trim()
  if (cf) return cf.slice(0, 128)
  return 'unknown'
}

function normalizeUserAgent(request: NextRequest): string {
  const ua = request.headers.get('user-agent')?.trim() ?? ''
  return ua.slice(0, 512)
}

function clientFingerprint(request: NextRequest): string {
  const raw = request.headers.get(CLIENT_FP_HEADER)?.trim() ?? ''
  return raw.slice(0, 128)
}

function hashKey(material: string): string {
  const { pepper } = getConfig()
  return createHash('sha256').update(pepper).update('|').update(material).digest('hex')
}

export type AuthRateScope = 'bb_participant' | 'bb_admin'

export function buildAuthRateLimitKeyHashes(
  scope: AuthRateScope,
  request: NextRequest,
  identity: string,
): { net: string; full: string; account: string | null } {
  const ip = getClientIp(request)
  const ua = normalizeUserAgent(request)
  const fp = clientFingerprint(request)
  const idNorm = identity.trim().toLowerCase().slice(0, 320)

  const netMaterial = `v1|${scope}|NET|${ip}|${ua}|${fp}`
  const fullMaterial = `v1|${scope}|FULL|${ip}|${ua}|${idNorm}|${fp}`
  const accountMaterial = idNorm ? `v1|${scope}|ACCT|${idNorm}` : ''

  return {
    net: hashKey(netMaterial),
    full: hashKey(fullMaterial),
    account: accountMaterial ? hashKey(accountMaterial) : null,
  }
}

function uniqueHashes(
  keys: { net: string; full: string; account: string | null },
  includeAccount: boolean,
): string[] {
  const list = [keys.net, keys.full]
  if (includeAccount && keys.account) list.push(keys.account)
  return [...new Set(list)]
}

export type ThrottleCheckResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number }

export async function checkAuthRateLimit(
  keys: { net: string; full: string; account: string | null },
): Promise<ThrottleCheckResult> {
  const hashes = uniqueHashes(keys, true)
  const rows = await prisma.authRateLimitBucket.findMany({
    where: { keyHash: { in: hashes } },
    select: { blockedUntil: true },
  })
  const now = Date.now()
  let maxUntil = 0
  for (const r of rows) {
    if (r.blockedUntil && r.blockedUntil.getTime() > now) {
      maxUntil = Math.max(maxUntil, r.blockedUntil.getTime())
    }
  }
  if (maxUntil > 0) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((maxUntil - now) / 1000)) }
  }
  return { ok: true }
}

async function applyFailureToKey(tx: Prisma.TransactionClient, keyHash: string) {
  const { maxFailures, baseBlockMinutes, maxBlockMinutes } = getConfig()
  const now = new Date()
  const row = await tx.authRateLimitBucket.findUnique({ where: { keyHash } })

  let failedAttempts = (row?.failedAttempts ?? 0) + 1
  let blockedUntil: Date | null = row?.blockedUntil ?? null
  let blockWave = row?.blockWave ?? 0

  if (blockedUntil && blockedUntil.getTime() > now.getTime()) {
    return
  }

  if (failedAttempts >= maxFailures) {
    const baseMs = baseBlockMinutes * 60_000
    const capMs = maxBlockMinutes * 60_000
    const waveMs = Math.min(capMs, baseMs * Math.pow(2, blockWave))
    blockedUntil = new Date(now.getTime() + waveMs)
    blockWave += 1
    failedAttempts = 0
  }

  await tx.authRateLimitBucket.upsert({
    where: { keyHash },
    create: {
      keyHash,
      failedAttempts,
      blockedUntil,
      blockWave,
    },
    update: {
      failedAttempts,
      blockedUntil,
      blockWave,
    },
  })
}

export async function recordAuthFailure(
  keys: {
    net: string
    full: string
    account: string | null
  },
  opts?: { countAccountBucket?: boolean },
): Promise<void> {
  const includeAccount = opts?.countAccountBucket !== false
  const hashes = uniqueHashes(keys, includeAccount)
  await prisma.$transaction(async (tx) => {
    for (const h of hashes) {
      await applyFailureToKey(tx, h)
    }
  })
}

export async function clearAuthRateLimit(keys: {
  net: string
  full: string
  account: string | null
}): Promise<void> {
  const hashes = uniqueHashes(keys, true)
  await prisma.authRateLimitBucket.deleteMany({
    where: { keyHash: { in: hashes } },
  })
}

export function rateLimitJsonResponse(retryAfterSec: number) {
  const minutes = Math.max(1, Math.ceil(retryAfterSec / 60))
  return {
    error: `Слишком много попыток входа. Подождите около ${minutes} мин.`,
    code: 'RATE_LIMITED',
    retryAfterSec,
  } as const
}
