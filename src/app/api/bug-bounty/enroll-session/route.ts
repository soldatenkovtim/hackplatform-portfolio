import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { linkBugBountyParticipantToUser } from '@/lib/bug-bounty/link-participant-user'
import { prisma } from '@/shared/lib/db'
import { getBugBountyParticipantStatus } from '@/shared/lib/bug-bounty/participant-status'
import { DEFAULT_BUG_BOUNTY_PRODUCT_SLUG } from '@/shared/lib/bug-bounty/products'
import { upsertParticipantProgramParticipation } from '@/shared/lib/bug-bounty/program-participation'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import { validatePhone } from '@/shared/lib/validation'

export const dynamic = 'force-dynamic'

const MAX_NAME = 120
const FALLBACK_PHONE = '+7 (000) 000-00-00'

type Body = {
  participantKey?: string
  productSlug?: string
  /**
   * `restore` — только привязать участника по сессии Collab, без записи в сезон продукта.
   * `enroll` — явная запись в активный сезон (кнопка «Регистрация» на лендинге).
   */
  mode?: 'restore' | 'enroll'
}

function resolvePhoneForEnroll(raw: string | null | undefined): string {
  const trimmed = raw?.trim() ?? ''
  const validation = validatePhone(trimmed)
  if (validation.isValid && validation.formatted) {
    return validation.formatted.length <= 32 ? validation.formatted : validation.formatted.slice(0, 32)
  }
  return FALLBACK_PHONE
}

function resolveDisplayName(name: string | null | undefined, email: string): string {
  const fromName = name?.trim()
  if (fromName && fromName.length <= MAX_NAME) return fromName
  if (fromName) return fromName.slice(0, MAX_NAME)
  const local = email.split('@')[0]?.trim()
  if (local) return local.slice(0, MAX_NAME)
  return 'Участник'
}

/**
 * POST /api/bug-bounty/enroll-session
 * Уже вошёл в HackPlatform (NextAuth): восстановить профиль BB и опционально записать в сезон продукта.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const sessionEmail = session?.user?.email?.trim().toLowerCase()
    if (!sessionEmail) {
      return NextResponse.json({ error: 'Требуется вход в аккаунт' }, { status: 401 })
    }

    const body = (await request.json()) as Body
    const mode = body.mode === 'enroll' ? 'enroll' : 'restore'
    const guestParticipantKey = body.participantKey?.trim() ?? ''
    const productSlug = body.productSlug?.trim() ?? ''

    if (!isParticipantKey(guestParticipantKey)) {
      return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: sessionEmail },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        passwordHash: true,
      },
    })
    if (!user) {
      return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 })
    }

    const emailNorm = user.email.trim().toLowerCase()
    const displayName = resolveDisplayName(user.name, emailNorm)
    const phoneStored = resolvePhoneForEnroll(user.phone)

    const existing = await prisma.bugBountyParticipant.findFirst({
      where: {
        OR: [{ userId: user.id }, { email: emailNorm }],
      },
      select: { id: true, participantKey: true, passwordHash: true },
    })

    let participantId: string
    let participantKey: string

    if (existing) {
      participantId = existing.id
      participantKey = existing.participantKey
      await prisma.bugBountyParticipant.update({
        where: { id: existing.id },
        data: {
          userId: user.id,
          email: emailNorm,
          displayName,
          phone: phoneStored,
          passwordHash: existing.passwordHash ?? user.passwordHash ?? undefined,
        },
      })
    } else {
      const created = await prisma.bugBountyParticipant.create({
        data: {
          participantKey: guestParticipantKey,
          email: emailNorm,
          displayName,
          phone: phoneStored,
          passwordHash: user.passwordHash,
          userId: user.id,
        },
        select: { id: true, participantKey: true },
      })
      participantId = created.id
      participantKey = created.participantKey
    }

    await linkBugBountyParticipantToUser(participantId)

    const slugForMembership =
      productSlug.trim().length > 0 ? productSlug.trim() : DEFAULT_BUG_BOUNTY_PRODUCT_SLUG

    if (mode === 'enroll') {
      await upsertParticipantProgramParticipation(participantId, slugForMembership)
    }

    const status = await getBugBountyParticipantStatus(participantKey, slugForMembership)
    if (!status.registered) {
      return NextResponse.json({ error: 'Участник не найден' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      participantKey,
      email: status.email,
      displayName: status.displayName,
      phone: status.phone,
      programEnrollment: status.programEnrollment,
    })
  } catch (e) {
    console.error('[bug-bounty/enroll-session]', e)
    return NextResponse.json({ error: 'Не удалось подключить к программе' }, { status: 500 })
  }
}
