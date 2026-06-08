import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/shared/lib/db'
import { resolveBugBountyModerationScope } from '@/shared/lib/bug-bounty/admin-auth'
import { isValidSlug, normalizeSlug } from '@/shared/lib/bug-bounty/products'



export const dynamic = 'force-dynamic'
const MAX_NAME = 120
const MAX_DESCRIPTION = 1_000

/**
 * Список продуктов багбаунти.
 * GET /api/bug-bounty/admin/products
 *
 * Доступен любому авторизованному админу (root/product/season): продуктовые админы могут
 * увидеть только свой продукт, сезонные — продукт своего сезона. Это нужно UI для шапки.
 */
export async function GET(request: NextRequest) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  if (scope.kind === 'designer') {
    return NextResponse.json({ products: [] })
  }

  const where =
    scope.kind === 'root'
      ? {}
      : scope.kind === 'product' || scope.kind === 'season'
        ? { id: scope.productId }
        : {}

  const rows = await prisma.bugBountyProduct.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { seasons: true, reports: true, admins: true } },
    },
  })

  return NextResponse.json({
    products: rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      seasonsCount: p._count.seasons,
      reportsCount: p._count.reports,
      adminsCount: p._count.admins,
    })),
  })
}

type CreateBody = {
  slug?: string
  name?: string
  description?: string | null
}

/**
 * Заведение нового продукта. Только root.
 * POST /api/bug-bounty/admin/products
 * Body: { slug, name, description? }
 *
 * NB: основной способ заведения продуктов — декларативный сидер
 * `scripts/seed-bug-bounty-products.mjs` (запускается командой `npm run db:seed-products`
 * после `prisma migrate deploy`). Этот эндпоинт оставлен как аварийная лазейка
 * для root-админа на случай, если сидер по каким-то причинам недоступен.
 * Из админки UI его не дёргает.
 */
export async function POST(request: NextRequest) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  if (resolved.scope.kind !== 'root') {
    return NextResponse.json(
      { error: 'Создавать продукты может только корневой админ' },
      { status: 403 },
    )
  }

  let body: CreateBody
  try {
    body = (await request.json()) as CreateBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const slug = normalizeSlug(body.slug ?? '')
  if (!slug || !isValidSlug(slug)) {
    return NextResponse.json(
      { error: 'Slug: 2–60 символов, латиница/цифры/тире, не может начинаться или заканчиваться тире' },
      { status: 400 },
    )
  }
  const name = (body.name ?? '').trim()
  if (!name || name.length > MAX_NAME) {
    return NextResponse.json({ error: `Название: 1–${MAX_NAME} символов` }, { status: 400 })
  }
  const description = body.description?.toString().trim() ?? ''
  if (description.length > MAX_DESCRIPTION) {
    return NextResponse.json(
      { error: `Описание: до ${MAX_DESCRIPTION} символов` },
      { status: 400 },
    )
  }

  try {
    const created = await prisma.bugBountyProduct.create({
      data: {
        slug,
        name,
        description: description.length > 0 ? description : null,
      },
      select: { id: true, slug: true, name: true, description: true },
    })
    return NextResponse.json({ ok: true, product: created })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return NextResponse.json(
        { error: 'Продукт с таким slug уже существует' },
        { status: 409 },
      )
    }
    console.error('[bug-bounty/admin/products POST]', e)
    return NextResponse.json({ error: 'Не удалось создать продукт' }, { status: 500 })
  }
}
