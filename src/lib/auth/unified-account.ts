import bcrypt from 'bcryptjs'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { BugBountyProgramEnrollment } from '@/shared/lib/bug-bounty/participant-status'
import { getBugBountyParticipantStatus } from '@/shared/lib/bug-bounty/participant-status'
import { DEFAULT_BUG_BOUNTY_PRODUCT_SLUG } from '@/shared/lib/bug-bounty/products'
import { syncUnifiedPasswordHashes } from '@/lib/auth/sync-unified-password'
import { verifyUserPassword } from '@/lib/verify-user-password'
import { validateBirthDate, validateEmail, validatePhone } from '@/shared/lib/validation'
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter'
import crypto from 'node:crypto'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'

const MAX_NAME = 120
const MAX_PHONE = 32
const MIN_PASSWORD = 8
const BCRYPT_ROUNDS = 12

export type UnifiedAccountProfile = {
  email: string
  displayName: string
  phone: string
  participantKey: string
  programEnrollment: BugBountyProgramEnrollment
}

async function hashPlatformPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

/**
 * Единая регистрация: User (соревнования) + BugBountyParticipant (багбаунти), один пароль.
 * Запись в сезон багбаунти — только по явному «Участвовать», не при регистрации на сайте.
 */
export async function registerUnifiedAccount(input: {
  email: string
  password: string
  displayName: string
  birthDate: string
  phone: string
  participantKey: string
  productSlug?: string
}): Promise<
  { ok: true; profile: UnifiedAccountProfile } | { ok: false; status: number; error: string; code?: string }
> {
  const emailNorm = input.email.trim().toLowerCase()
  // «Имя для турнирной таблицы» необязательно: партнёры могут регистрироваться без него.
  const displayNameRaw = input.displayName.trim()
  const displayName = displayNameRaw.length > 0 ? displayNameRaw : null
  const birthDateRaw = input.birthDate.trim()
  const phoneRaw = input.phone.trim()
  const participantKey = input.participantKey.trim()

  if (!isParticipantKey(participantKey)) {
    return { ok: false, status: 400, error: 'Некорректный ключ участника' }
  }

  const emailValidation = validateEmail(emailNorm)
  if (!emailValidation.isValid) {
    return { ok: false, status: 400, error: emailValidation.error ?? 'Укажите корректную почту' }
  }
  if (displayName) {
    if (displayName.length > MAX_NAME) {
      return { ok: false, status: 400, error: 'Имя слишком длинное' }
    }
    const displayNameProfanity = getProfanityRejectionReason(displayName, 'name')
    if (displayNameProfanity) {
      return {
        ok: false,
        status: 400,
        error: displayNameProfanity,
        code: 'PROFANITY_DISPLAY_NAME',
      }
    }
  }
  const phoneValidation = validatePhone(phoneRaw)
  if (!phoneValidation.isValid) {
    return { ok: false, status: 400, error: phoneValidation.error ?? 'Укажите корректный телефон' }
  }
  const birthDateValidation = validateBirthDate(birthDateRaw)
  if (!birthDateValidation.isValid) {
    return {
      ok: false,
      status: 400,
      error: birthDateValidation.error ?? 'Укажите корректную дату рождения',
      code:
        birthDateValidation.code === 'UNDERAGE'
          ? 'UNDERAGE_REGISTRATION'
          : 'INVALID_BIRTH_DATE',
    }
  }
  const birthDate = birthDateValidation.parsed
  if (!birthDate) {
    return { ok: false, status: 400, error: 'Укажите корректную дату рождения', code: 'INVALID_BIRTH_DATE' }
  }
  const phoneStored = phoneValidation.formatted ?? phoneRaw
  if (phoneStored.length > MAX_PHONE) {
    return { ok: false, status: 400, error: 'Номер телефона слишком длинный' }
  }
  if (input.password.length < MIN_PASSWORD) {
    return {
      ok: false,
      status: 400,
      error: `Введите не менее ${MIN_PASSWORD} символов`,
    }
  }

  const passwordHash = await hashPlatformPassword(input.password)

  const existingByEmail = await prisma.bugBountyParticipant.findUnique({
    where: { email: emailNorm },
    select: { participantKey: true },
  })
  if (existingByEmail && existingByEmail.participantKey !== participantKey) {
    return {
      ok: false,
      status: 409,
      error: 'Эта почта уже занята. Войдите под этой почтой.',
    }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: emailNorm },
    select: { id: true, deactivatedAt: true },
  })
  if (existingUser?.deactivatedAt) {
    return {
      ok: false,
      status: 403,
      error: 'Этот аккаунт деактивирован. Для восстановления доступа обратитесь в поддержку.',
      code: 'ACCOUNT_DEACTIVATED',
    }
  }
  if (existingUser) {
    const linked = await prisma.bugBountyParticipant.findFirst({
      where: { userId: existingUser.id },
      select: { participantKey: true },
    })
    if (linked && linked.participantKey !== participantKey) {
      return {
        ok: false,
        status: 409,
        error: 'Эта почта уже занята. Войдите под этой почтой.',
      }
    }
  }

  try {
    let participant = await prisma.bugBountyParticipant.upsert({
      where: { participantKey },
      create: {
        participantKey,
        email: emailNorm,
        displayName,
        birthDate,
        phone: phoneStored,
        passwordHash,
      },
      update: {
        email: emailNorm,
        displayName,
        birthDate,
        phone: phoneStored,
        passwordHash,
      },
      select: { id: true, participantKey: true },
    })

    let user = await prisma.user.findUnique({ where: { email: emailNorm } })
    if (!user) {
      const emailPrefix = emailNorm.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_')
      let username = emailPrefix
      let counter = 1
      while (await prisma.user.findUnique({ where: { username } })) {
        username = `${emailPrefix}${counter}`
        counter++
      }
      user = await prisma.user.create({
        data: {
          email: emailNorm,
          name: displayName,
          username,
          phone: phoneStored,
          passwordHash,
          emailVerified: new Date(),
          role: 'user',
          karma: 10,
        },
      })
      await prisma.activity.create({
        data: {
          userId: user.id,
          type: 'profile_updated',
          title: 'Profile создан',
          description: 'Вы присоединились к платформе',
        },
      })
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          // Не затираем уже сохранённое имя, если поле оставили пустым.
          ...(displayName ? { name: displayName } : {}),
          phone: phoneStored,
          passwordHash,
        },
      })
    }

    participant = await prisma.bugBountyParticipant.update({
      where: { id: participant.id },
      data: { userId: user.id },
      select: { id: true, participantKey: true },
    })

    return {
      ok: true,
      profile: {
        email: emailNorm,
        displayName: displayName ?? '',
        phone: phoneStored,
        participantKey: participant.participantKey,
        programEnrollment: 'not_enrolled',
      },
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return {
        ok: false,
        status: 409,
        error: 'Эта почта уже занята. Войдите под этой почтой.',
      }
    }
    throw e
  }
}

/**
 * Вход: пароль проверяется по User или по BugBountyParticipant; профили связываются.
 */
export async function signInUnifiedAccount(input: {
  email: string
  password: string
  /** Гостевой ключ браузера; если нет — используется ключ аккаунта по почте. */
  participantKey?: string
  productSlug?: string
}): Promise<
  | { ok: true; profile: UnifiedAccountProfile }
  | { ok: false; status: number; error: string; code?: string }
> {
  const emailNorm = input.email.trim().toLowerCase()
  const guestParticipantKey = input.participantKey?.trim() ?? ''
  const productSlug =
    input.productSlug?.trim() || DEFAULT_BUG_BOUNTY_PRODUCT_SLUG

  if (guestParticipantKey && !isParticipantKey(guestParticipantKey)) {
    return { ok: false, status: 400, error: 'Некорректный ключ участника' }
  }
  if (!input.password) {
    return { ok: false, status: 400, error: 'Введите пароль' }
  }

  const emailValidation = validateEmail(emailNorm)
  if (!emailValidation.isValid) {
    return { ok: false, status: 400, error: emailValidation.error ?? 'Укажите корректную почту' }
  }

  const [user, participantByEmail, participantByKey] = await Promise.all([
    prisma.user.findUnique({
      where: { email: emailNorm },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        passwordHash: true,
        deactivatedAt: true,
      },
    }),
    prisma.bugBountyParticipant.findUnique({
      where: { email: emailNorm },
      select: {
        id: true,
        participantKey: true,
        email: true,
        displayName: true,
        phone: true,
        passwordHash: true,
        userId: true,
      },
    }),
    guestParticipantKey
      ? prisma.bugBountyParticipant.findUnique({
          where: { participantKey: guestParticipantKey },
          select: { id: true, email: true, participantKey: true },
        })
      : Promise.resolve(null),
  ])

  if (!user && !participantByEmail) {
    return {
      ok: false,
      status: 404,
      error: 'Почта не найдена',
      code: 'EMAIL_NOT_FOUND',
    }
  }

  if (user?.deactivatedAt) {
    return {
      ok: false,
      status: 403,
      error: 'Аккаунт деактивирован',
      code: 'ACCOUNT_DEACTIVATED',
    }
  }

  const passwordOkFromUser =
    user?.passwordHash != null &&
    (await verifyUserPassword(input.password, user.passwordHash))
  const passwordOkFromParticipant =
    participantByEmail?.passwordHash != null &&
    (await verifyUserPassword(input.password, participantByEmail.passwordHash))

  if (!passwordOkFromUser && !passwordOkFromParticipant) {
    if (!user?.passwordHash && !participantByEmail?.passwordHash) {
      return {
        ok: false,
        status: 403,
        error:
          'Пароль ещё не задан. Зарегистрируйтесь с паролем или восстановите доступ по почте.',
        code: 'PASSWORD_NOT_SET',
      }
    }
    return { ok: false, status: 401, error: 'Неверный пароль' }
  }

  const passwordHash = passwordOkFromParticipant && participantByEmail?.passwordHash
    ? participantByEmail.passwordHash
    : passwordOkFromUser && user?.passwordHash
      ? user.passwordHash
      : await hashPlatformPassword(input.password)

  let participantId: string
  let resolvedParticipantKey: string
  let displayName: string
  let phoneStored: string

  if (participantByEmail) {
    participantId = participantByEmail.id
    resolvedParticipantKey = participantByEmail.participantKey
    displayName = participantByEmail.displayName ?? ''
    phoneStored = participantByEmail.phone
    if (participantByKey && participantByKey.id !== participantByEmail.id) {
      // Гостевой ключ в браузере не совпадает с аккаунтом по почте — используем ключ аккаунта.
      resolvedParticipantKey = participantByEmail.participantKey
    }
  } else if (user) {
    displayName = user.name?.trim() || emailNorm.split('@')[0] || 'Участник'
    phoneStored = user.phone?.trim() || '+7 (000) 000-00-00'
    const keyForCreate =
      guestParticipantKey && isParticipantKey(guestParticipantKey)
        ? guestParticipantKey
        : crypto.randomUUID()
    const created = await prisma.bugBountyParticipant.create({
      data: {
        participantKey: keyForCreate,
        email: emailNorm,
        displayName: displayName.slice(0, MAX_NAME),
        phone: phoneStored.slice(0, MAX_PHONE),
        passwordHash,
        userId: user.id,
      },
      select: { id: true, participantKey: true },
    })
    participantId = created.id
    resolvedParticipantKey = created.participantKey
  } else {
    return { ok: false, status: 500, error: 'Не удалось войти' }
  }

  if (user) {
    await syncUnifiedPasswordHashes({
      userId: user.id,
      participantId,
      passwordHash,
    })
    await prisma.bugBountyParticipant.update({
      where: { id: participantId },
      data: {
        userId: user.id,
        email: emailNorm,
        ...(user.name ? { displayName: user.name.slice(0, MAX_NAME) } : {}),
        ...(user.phone ? { phone: user.phone.slice(0, MAX_PHONE) } : {}),
      },
    })
    await prisma.user.update({
      where: { id: user.id },
      data: { lastSeenAt: new Date() },
    })
  } else {
    const emailPrefix = emailNorm.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_')
    let username = emailPrefix
    let counter = 1
    while (await prisma.user.findUnique({ where: { username } })) {
      username = `${emailPrefix}${counter}`
      counter++
    }
    const createdUser = await prisma.user.create({
      data: {
        email: emailNorm,
        name: displayName,
        username,
        phone: phoneStored,
        passwordHash,
        emailVerified: new Date(),
        role: 'user',
        karma: 10,
      },
    })
    await prisma.bugBountyParticipant.update({
      where: { id: participantId },
      data: { userId: createdUser.id },
    })
    await prisma.user.update({
      where: { id: createdUser.id },
      data: { lastSeenAt: new Date() },
    })
  }

  const status = await getBugBountyParticipantStatus(resolvedParticipantKey, productSlug)

  return {
    ok: true,
    profile: {
      email: emailNorm,
      displayName: status.registered ? status.displayName : displayName,
      phone: status.registered ? status.phone : phoneStored,
      participantKey: resolvedParticipantKey,
      programEnrollment: status.registered ? status.programEnrollment : 'not_enrolled',
    },
  }
}
