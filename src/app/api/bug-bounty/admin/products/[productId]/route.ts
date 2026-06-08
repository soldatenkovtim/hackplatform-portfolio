import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/shared/lib/db'
import { resolveBugBountyModerationScope } from '@/shared/lib/bug-bounty/admin-auth'
import { isValidSlug, normalizeSlug } from '@/shared/lib/bug-bounty/products'



export const dynamic = 'force-dynamic'
const MAX_NAME = 120
const MAX_DESCRIPTION = 1_000

type RouteCtx = { params: Promise<{ productId: string }> }

type PatchBody = {
  slug?: string
  name?: string
  description?: string | null
}

/**
 * Редактирование продукта (slug/name/description). Только root.
 */
export async function PATCH(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  if (resolved.scope.kind !== 'root') {
    return NextResponse.json({ error: 'Только корневой админ' }, { status: 403 })
  }

  const { productId } = await ctx.params
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный id продукта' }, { status: 400 })
  }

  let body: PatchBody
  try {
    body = (await request.json()) as PatchBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const data: Prisma.BugBountyProductUpdateInput = {}

  if (typeof body.slug === 'string') {
    const slug = normalizeSlug(body.slug)
    if (!slug || !isValidSlug(slug)) {
      return NextResponse.json({ error: 'Некорректный slug' }, { status: 400 })
    }
    data.slug = slug
  }
  if (typeof body.name === 'string') {
    const name = body.name.trim()
    if (!name || name.length > MAX_NAME) {
      return NextResponse.json({ error: `Название: 1–${MAX_NAME} символов` }, { status: 400 })
    }
    data.name = name
  }
  if (body.description !== undefined) {
    if (body.description === null) {
      data.description = null
    } else {
      const d = body.description.toString().trim()
      if (d.length > MAX_DESCRIPTION) {
        return NextResponse.json(
          { error: `Описание: до ${MAX_DESCRIPTION} символов` },
          { status: 400 },
        )
      }
      data.description = d.length > 0 ? d : null
    }
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Нет изменений' }, { status: 400 })
  }

  try {
    const updated = await prisma.bugBountyProduct.update({
      where: { id: productId },
      data,
      select: { id: true, slug: true, name: true, description: true },
    })
    return NextResponse.json({ ok: true, product: updated })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2025') {
        return NextResponse.json({ error: 'Продукт не найден' }, { status: 404 })
      }
      if (e.code === 'P2002') {
        return NextResponse.json(
          { error: 'Продукт с таким slug уже существует' },
          { status: 409 },
        )
      }
    }
    console.error('[bug-bounty/admin/products PATCH]', e)
    return NextResponse.json({ error: 'Не удалось обновить продукт' }, { status: 500 })
  }
}

/**
 * Удаление продукта. Запрещено, если внутри есть сезоны, репорты или админы — их надо
 * сначала удалить вручную (защита от случайной потери данных).
 */
export async function DELETE(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  if (resolved.scope.kind !== 'root') {
    return NextResponse.json({ error: 'Только корневой админ' }, { status: 403 })
  }

  const { productId } = await ctx.params
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный id продукта' }, { status: 400 })
  }

  const counts = await prisma.bugBountyProduct.findUnique({
    where: { id: productId },
    select: {
      _count: { select: { seasons: true, reports: true, admins: true } },
    },
  })
  if (!counts) {
    return NextResponse.json({ error: 'Продукт не найден' }, { status: 404 })
  }

  if (
    counts._count.seasons > 0 ||
    counts._count.reports > 0 ||
    counts._count.admins > 0
  ) {
    return NextResponse.json(
      {
        error:
          'Нельзя удалить продукт: внутри есть сезоны, репорты или админы. Удалите их вручную.',
        counts: counts._count,
      },
      { status: 409 },
    )
  }

  await prisma.bugBountyProduct.delete({ where: { id: productId } })
  return NextResponse.json({ ok: true })
}
