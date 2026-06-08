import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import {
  isValidSlug,
  normalizeSlug,
  validateSeasonWindow,
} from '@/shared/lib/bug-bounty/products'


export const dynamic = 'force-dynamic'
const MAX_NAME = 120

type RouteCtx = { params: Promise<{ productId: string }> }

type CreateBody = {
  slug?: string
  name?: string
  startsAt?: string
  endsAt?: string | null
}

function parseDate(value: string | null | undefined): Date | null | 'invalid' {
  if (value === undefined || value === null) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'invalid'
  return d
}

/**
 * Список сезонов продукта.
 * GET /api/bug-bounty/admin/products/:productId/seasons
 *
 * Доступ: root, продуктовый админ этого продукта, сезонный админ внутри этого продукта
 * (последний видит только свой сезон, остальные — все).
 */
export async function GET(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const { productId } = await ctx.params
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный id продукта' }, { status: 400 })
  }

  if (!scopeAllows(scope, { productId })) {
    return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
  }

  const where: Prisma.BugBountySeasonWhereInput = { productId }
  if (scope.kind === 'season') {
    where.id = scope.seasonId
  }

  const rows = await prisma.bugBountySeason.findMany({
    where,
    orderBy: { startsAt: 'desc' },
    select: {
      id: true,
      slug: true,
      name: true,
      startsAt: true,
      endsAt: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { reports: true, memberships: true, admins: true } },
    },
  })

  const now = Date.now()

  return NextResponse.json({
    seasons: rows.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      startsAt: s.startsAt.toISOString(),
      endsAt: s.endsAt?.toISOString() ?? null,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      isActive:
        s.startsAt.getTime() <= now && (!s.endsAt || s.endsAt.getTime() > now),
      reportsCount: s._count.reports,
      participantsCount: s._count.memberships,
      adminsCount: s._count.admins,
    })),
  })
}

/**
 * Создание сезона. root и продуктовый админ этого продукта.
 */
export async function POST(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const { productId } = await ctx.params
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный id продукта' }, { status: 400 })
  }

  if (scope.kind === 'season') {
    return NextResponse.json(
      { error: 'Сезонный админ не может заводить новые сезоны' },
      { status: 403 },
    )
  }
  if (!scopeAllows(scope, { productId })) {
    return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
  }

  const product = await prisma.bugBountyProduct.findUnique({
    where: { id: productId },
    select: { id: true },
  })
  if (!product) {
    return NextResponse.json({ error: 'Продукт не найден' }, { status: 404 })
  }

  let body: CreateBody
  try {
    body = (await request.json()) as CreateBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const slug = normalizeSlug(body.slug ?? '')
  if (!slug || !isValidSlug(slug)) {
    return NextResponse.json({ error: 'Некорректный slug сезона' }, { status: 400 })
  }
  const name = (body.name ?? '').trim()
  if (!name || name.length > MAX_NAME) {
    return NextResponse.json({ error: `Название: 1–${MAX_NAME} символов` }, { status: 400 })
  }
  const startsAt = parseDate(body.startsAt)
  if (startsAt === 'invalid' || !startsAt) {
    return NextResponse.json({ error: 'Укажите дату старта в ISO 8601' }, { status: 400 })
  }
  const endsAtParsed = parseDate(body.endsAt ?? null)
  if (endsAtParsed === 'invalid') {
    return NextResponse.json({ error: 'Дата окончания: ISO 8601 или null' }, { status: 400 })
  }
  const endsAt = endsAtParsed

  // Едрешим валидацию через общий хелпер: ловит [start>=end] и пересечения с другими сезонами
  // продукта. Создание нового сезона не может «закрыть» существующий, поэтому CONFIRM_REQUIRED
  // тут не возникает.
  const validation = await validateSeasonWindow({
    productId,
    seasonId: null,
    startsAt,
    endsAt,
  })
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error.message, ...validation.error },
      { status: 400 },
    )
  }

  try {
    const created = await prisma.bugBountySeason.create({
      data: { productId, slug, name, startsAt, endsAt },
      select: { id: true, slug: true, name: true, startsAt: true, endsAt: true },
    })
    return NextResponse.json({
      ok: true,
      season: {
        id: created.id,
        slug: created.slug,
        name: created.name,
        startsAt: created.startsAt.toISOString(),
        endsAt: created.endsAt?.toISOString() ?? null,
      },
    })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return NextResponse.json(
        { error: 'Сезон с таким slug уже есть в этом продукте' },
        { status: 409 },
      )
    }
    console.error('[bug-bounty/admin/seasons POST]', e)
    return NextResponse.json({ error: 'Не удалось создать сезон' }, { status: 500 })
  }
}
