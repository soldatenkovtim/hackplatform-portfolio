import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyAdminScope,
  resolveBugBountyModerationScope,
} from '@/shared/lib/bug-bounty/admin-auth'
import { hashPassword } from '@/shared/lib/bug-bounty/password'



export const dynamic = 'force-dynamic'
const MIN_PASSWORD = 8
const MAX_LOGIN = 80
const LOGIN_RE = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/

function isValidLogin(value: string): boolean {
  return value.length >= 3 && value.length <= MAX_LOGIN && LOGIN_RE.test(value)
}

/**
 * Список дочерних админов в видимости текущего scope.
 * - root: все.
 * - product: все админы в его продукте (продуктовые + сезонные).
 */
export async function GET(request: NextRequest) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  if (scope.kind === 'designer') {
    return NextResponse.json({ accounts: [] })
  }

  const where: Prisma.BugBountyAdminAccountWhereInput =
    scope.kind === 'root'
      ? {}
      : scope.kind === 'product'
        ? { productId: scope.productId }
        : scope.kind === 'season'
          ? { seasonId: scope.seasonId }
          : {}

  const rows = await prisma.bugBountyAdminAccount.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      login: true,
      scopeKind: true,
      productId: true,
      seasonId: true,
      createdByKind: true,
      createdAt: true,
      lastLoginAt: true,
      product: { select: { slug: true, name: true } },
      season: { select: { slug: true, name: true } },
    },
  })

  return NextResponse.json({
    accounts: rows.map((a) => ({
      id: a.id,
      login: a.login,
      scopeKind: a.scopeKind,
      productId: a.productId,
      seasonId: a.seasonId,
      productSlug: a.product?.slug ?? null,
      productName: a.product?.name ?? null,
      seasonSlug: a.season?.slug ?? null,
      seasonName: a.season?.name ?? null,
      createdByKind: a.createdByKind,
      createdAt: a.createdAt.toISOString(),
      lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
    })),
  })
}

type CreateBody = {
  login?: string
  password?: string
  scopeKind?: 'PRODUCT' | 'DESIGNER' | 'COMPETITION'
  productId?: string
}

/**
 * Создание дочернего админа.
 *
 * Жизненным циклом учёток управляет только корневой админ. Продуктовые и сезонные
 * админы учётки не заводят — это решение принимается «выше», чтобы дочерние
 * не плодили друг друга и не повышали себе область видимости через создание/перенос.
 *
 * Login приводится к нижнему регистру; уникальность контролируется БД.
 */
export async function POST(request: NextRequest) {
  const resolved = await resolveBugBountyAdminScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  if (scope.kind !== 'root') {
    return NextResponse.json(
      { error: 'Заводить админов может только корневой админ' },
      { status: 403 },
    )
  }

  let body: CreateBody
  try {
    body = (await request.json()) as CreateBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const login = (body.login ?? '').trim().toLowerCase()
  if (!isValidLogin(login)) {
    return NextResponse.json(
      { error: 'Логин: 3–80 символов, латиница/цифры/._-, не может начинаться или заканчиваться разделителем' },
      { status: 400 },
    )
  }
  const password = body.password ?? ''
  if (password.length < MIN_PASSWORD) {
    return NextResponse.json(
      { error: `Пароль не короче ${MIN_PASSWORD} символов` },
      { status: 400 },
    )
  }

  const scopeKind = body.scopeKind
  if (scopeKind !== 'PRODUCT' && scopeKind !== 'DESIGNER' && scopeKind !== 'COMPETITION') {
    return NextResponse.json(
      { error: 'scopeKind: PRODUCT, DESIGNER или COMPETITION' },
      { status: 400 },
    )
  }

  let productId: string | null = null
  const seasonId: string | null = null

  if (scopeKind === 'DESIGNER' || scopeKind === 'COMPETITION') {
    // productId/seasonId не нужны
  } else if (scopeKind === 'PRODUCT') {
    const pid = body.productId?.trim() ?? ''
    if (!pid) {
      return NextResponse.json({ error: 'Укажите productId' }, { status: 400 })
    }
    const product = await prisma.bugBountyProduct.findUnique({
      where: { id: pid },
      select: { id: true },
    })
    if (!product) {
      return NextResponse.json({ error: 'Продукт не найден' }, { status: 404 })
    }
    productId = product.id
  }

  try {
    const passwordHash = await hashPassword(password)
    const created = await prisma.bugBountyAdminAccount.create({
      data: {
        login,
        passwordHash,
        scopeKind,
        ...(productId ? { productId } : {}),
        ...(seasonId ? { seasonId } : {}),
        createdByKind: scope.kind,
        createdById: resolved.adminId,
      },
      select: {
        id: true,
        login: true,
        scopeKind: true,
        productId: true,
        seasonId: true,
      },
    })
    return NextResponse.json({ ok: true, account: created })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return NextResponse.json(
        { error: 'Админ с таким логином уже существует' },
        { status: 409 },
      )
    }
    console.error('[bug-bounty/admin/admin-accounts POST]', e)
    return NextResponse.json({ error: 'Не удалось создать админа' }, { status: 500 })
  }
}
