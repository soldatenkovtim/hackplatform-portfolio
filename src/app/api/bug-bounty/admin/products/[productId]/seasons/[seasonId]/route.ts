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

type RouteCtx = { params: Promise<{ productId: string; seasonId: string }> }

type PatchBody = {
  slug?: string
  name?: string
  startsAt?: string
  endsAt?: string | null
  /**
   * Подтверждение «опасного» изменения дат: если новые тайминги закрывают сезон,
   * который СЕЙЧАС активен (idущий чемпионат), сервер требует confirm:true.
   * Без него — 409 CONFIRM_REQUIRED, чтобы не положить чемп случайным кликом.
   */
  confirm?: boolean
}

function parseDate(value: string | null | undefined): Date | null | 'invalid' {
  if (value === undefined) return null
  if (value === null) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'invalid'
  return d
}

async function ensureSeason(productId: string, seasonId: string) {
  const season = await prisma.bugBountySeason.findUnique({
    where: { id: seasonId },
    select: {
      id: true,
      productId: true,
      startsAt: true,
      endsAt: true,
      _count: { select: { reports: true, admins: true } },
    },
  })
  if (!season || season.productId !== productId) return null
  return season
}

export async function PATCH(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const { productId, seasonId } = await ctx.params
  if (!productId || !seasonId) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }
  if (scope.kind === 'season') {
    return NextResponse.json(
      { error: 'Сезонный админ не может править параметры сезона' },
      { status: 403 },
    )
  }
  if (!scopeAllows(scope, { productId })) {
    return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
  }
  const season = await ensureSeason(productId, seasonId)
  if (!season) {
    return NextResponse.json({ error: 'Сезон не найден' }, { status: 404 })
  }

  let body: PatchBody
  try {
    body = (await request.json()) as PatchBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const data: Prisma.BugBountySeasonUpdateInput = {}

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
  let nextStartsAt: Date | undefined
  let nextEndsAt: Date | null | undefined
  if (body.startsAt !== undefined) {
    const startsAt = parseDate(body.startsAt)
    if (startsAt === 'invalid' || !startsAt) {
      return NextResponse.json({ error: 'Некорректный startsAt' }, { status: 400 })
    }
    nextStartsAt = startsAt
  }
  if (body.endsAt !== undefined) {
    if (body.endsAt === null) {
      nextEndsAt = null
    } else {
      const endsAt = parseDate(body.endsAt)
      if (endsAt === 'invalid' || !endsAt) {
        return NextResponse.json({ error: 'Некорректный endsAt' }, { status: 400 })
      }
      nextEndsAt = endsAt
    }
  }

  // Если изменили хотя бы одну из дат — гоняем валидацию окна сезона ДО записи.
  // Хелпер ловит инвалидный диапазон, пересечения и попытку закрыть идущий чемп
  // задним числом без явного confirm:true.
  if (nextStartsAt !== undefined || nextEndsAt !== undefined) {
    const finalStart = nextStartsAt ?? season.startsAt
    const finalEnd = nextEndsAt === undefined ? season.endsAt : nextEndsAt
    const validation = await validateSeasonWindow({
      productId,
      seasonId,
      startsAt: finalStart,
      endsAt: finalEnd,
      currentWindow: { startsAt: season.startsAt, endsAt: season.endsAt },
      confirm: body.confirm === true,
    })
    if (!validation.ok) {
      const status = validation.error.code === 'CONFIRM_REQUIRED' ? 409 : 400
      return NextResponse.json({ error: validation.error.message, ...validation.error }, { status })
    }
    if (nextStartsAt !== undefined) data.startsAt = nextStartsAt
    if (nextEndsAt !== undefined) data.endsAt = nextEndsAt
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Нет изменений' }, { status: 400 })
  }

  try {
    const updated = await prisma.bugBountySeason.update({
      where: { id: seasonId },
      data,
      select: { id: true, slug: true, name: true, startsAt: true, endsAt: true },
    })
    return NextResponse.json({
      ok: true,
      season: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        startsAt: updated.startsAt.toISOString(),
        endsAt: updated.endsAt?.toISOString() ?? null,
      },
    })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return NextResponse.json(
        { error: 'Сезон с таким slug уже есть в этом продукте' },
        { status: 409 },
      )
    }
    console.error('[bug-bounty/admin/seasons PATCH]', e)
    return NextResponse.json({ error: 'Не удалось обновить сезон' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const { productId, seasonId } = await ctx.params
  if (!productId || !seasonId) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }
  if (scope.kind === 'season') {
    return NextResponse.json({ error: 'Сезонный админ не может удалить сезон' }, { status: 403 })
  }
  if (!scopeAllows(scope, { productId })) {
    return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
  }
  const season = await ensureSeason(productId, seasonId)
  if (!season) {
    return NextResponse.json({ error: 'Сезон не найден' }, { status: 404 })
  }

  if (season._count.reports > 0 || season._count.admins > 0) {
    return NextResponse.json(
      {
        error:
          'Нельзя удалить сезон: внутри есть репорты или сезонные админы. Удалите их вручную.',
        counts: season._count,
      },
      { status: 409 },
    )
  }

  await prisma.bugBountySeason.delete({ where: { id: seasonId } })
  return NextResponse.json({ ok: true })
}
