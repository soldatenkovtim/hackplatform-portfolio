import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { prisma } from '@/shared/lib/db'
import { resolveBugBountyAdminScope } from '@/shared/lib/bug-bounty/admin-auth'
import {
  generateTotpSecret,
  ROOT_TOTP_ID,
  totpKeyUri,
} from '@/shared/lib/bug-bounty/admin-totp'

export const dynamic = 'force-dynamic'

/**
 * Старт привязки Google Authenticator: сохраняет pending-секрет и возвращает otpauth URL + SVG QR.
 */
export async function POST(request: NextRequest) {
  const resolved = await resolveBugBountyAdminScope(request, { allowPendingTotpSetup: true })
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  if (resolved.totpAccess !== 'totp_setup') {
    return NextResponse.json(
      { error: 'Привязка доступна только на шаге первичной настройки 2FA после входа' },
      { status: 403 },
    )
  }

  if (resolved.scope.kind === 'root') {
    const existing = await prisma.bugBountyAdminRootSecurity.findUnique({
      where: { id: ROOT_TOTP_ID },
      select: { totpSecret: true },
    })
    if (existing?.totpSecret && existing.totpSecret.length > 0) {
      return NextResponse.json({ error: '2FA для корневого админа уже включена' }, { status: 400 })
    }
    const secret = generateTotpSecret()
    await prisma.bugBountyAdminRootSecurity.upsert({
      where: { id: ROOT_TOTP_ID },
      create: { id: ROOT_TOTP_ID, totpPendingSecret: secret },
      update: { totpPendingSecret: secret },
    })
    const otpauthUrl = totpKeyUri({ secret, accountLabel: 'root' })
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 })
    return NextResponse.json({ otpauthUrl, qrDataUrl })
  }

  if (!resolved.adminId) {
    return NextResponse.json({ error: 'Некорректная сессия' }, { status: 500 })
  }

  const acc = await prisma.bugBountyAdminAccount.findUnique({
    where: { id: resolved.adminId },
    select: { login: true, totpSecret: true },
  })
  if (!acc) {
    return NextResponse.json({ error: 'Учётная запись не найдена' }, { status: 404 })
  }
  if (acc.totpSecret && acc.totpSecret.length > 0) {
    return NextResponse.json({ error: '2FA для этой учётки уже включена' }, { status: 400 })
  }

  const secret = generateTotpSecret()
  await prisma.bugBountyAdminAccount.update({
    where: { id: resolved.adminId },
    data: { totpPendingSecret: secret },
  })
  const otpauthUrl = totpKeyUri({ secret, accountLabel: acc.login })
  const qrDataUrl = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 })
  return NextResponse.json({ otpauthUrl, qrDataUrl })
}
