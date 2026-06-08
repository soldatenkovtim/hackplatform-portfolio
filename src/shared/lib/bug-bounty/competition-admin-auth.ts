import type { NextRequest } from 'next/server'
import {
  resolveBugBountyAdminScope,
  type ResolvedScope,
} from '@/shared/lib/bug-bounty/admin-auth'

export type CompetitionAdminAuth =
  | { ok: true; role: 'root'; resolved: Extract<ResolvedScope, { ok: true }> }
  | { ok: true; role: 'competition'; resolved: Extract<ResolvedScope, { ok: true }> }
  | { ok: true; role: 'designer'; resolved: Extract<ResolvedScope, { ok: true }> }
  | { ok: false; status: number; body: { error: string; code?: string } }

function blockTotpSetup(resolved: Extract<ResolvedScope, { ok: true }>) {
  if (resolved.totpAccess === 'totp_setup') {
    return {
      ok: false as const,
      status: 403,
      body: {
        error: 'Завершите настройку двухфакторной аутентификации',
        code: 'TOTP_SETUP_REQUIRED',
      },
    }
  }
  return null
}

/** Корневой or админ competitions — управление competitionsми и категориями рейтинга. */
export async function verifyCompetitionManager(
  request: NextRequest,
): Promise<CompetitionAdminAuth> {
  const resolved = await resolveBugBountyAdminScope(request)
  if (!resolved.ok) return resolved
  if (resolved.scope.kind !== 'root' && resolved.scope.kind !== 'competition') {
    return { ok: false, status: 403, body: { error: 'Недоступно' } }
  }
  const totpBlock = blockTotpSetup(resolved)
  if (totpBlock) return totpBlock
  return {
    ok: true,
    role: resolved.scope.kind === 'root' ? 'root' : 'competition',
    resolved,
  }
}

/** @deprecated Используйте verifyCompetitionManager */
export async function verifyCompetitionRootAdmin(
  request: NextRequest,
): Promise<CompetitionAdminAuth> {
  return verifyCompetitionManager(request)
}

/** Дизайнер — только назначенные competitions и только изображения. */
export async function verifyCompetitionDesigner(
  request: NextRequest,
): Promise<CompetitionAdminAuth> {
  const resolved = await resolveBugBountyAdminScope(request)
  if (!resolved.ok) return resolved
  if (resolved.scope.kind !== 'designer') {
    return { ok: false, status: 403, body: { error: 'Доступ только для дизайнеров' } }
  }
  if (!resolved.adminId) {
    return { ok: false, status: 403, body: { error: 'Сессия дизайнера недействительна' } }
  }
  const totpBlock = blockTotpSetup(resolved)
  if (totpBlock) return totpBlock
  return { ok: true, role: 'designer', resolved }
}

/** Корень or дизайнер (для upload-image, preview). */
export async function verifyCompetitionDesignerOrRoot(
  request: NextRequest,
): Promise<CompetitionAdminAuth> {
  const manager = await verifyCompetitionManager(request)
  if (manager.ok) return manager
  return verifyCompetitionDesigner(request)
}
