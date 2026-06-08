import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'

export const dynamic = 'force-dynamic'

const MAX_TITLE = 200
const MAX_BODY = 5000
const MAX_SECTIONS = 20

type RouteCtx = { params: Promise<{ productId: string }> }

type SectionInput = {
  title?: string
  body?: string
}

/**
 * GET /api/bug-bounty/admin/products/:productId/rules
 * Возвращает секции правил продукта, отсортированные по orderIndex.
 */
export async function GET(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }

  const { productId } = await ctx.params
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный id продукта' }, { status: 400 })
  }
  if (!scopeAllows(resolved.scope, { productId })) {
    return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
  }

  const sections = await prisma.bugBountyRulesSection.findMany({
    where: { productId },
    orderBy: { orderIndex: 'asc' },
    select: {
      id: true,
      orderIndex: true,
      title: true,
      body: true,
      updatedAt: true,
    },
  })

  return NextResponse.json({ sections })
}

/**
 * PUT /api/bug-bounty/admin/products/:productId/rules
 * Полная перезапись секций правил: принимает массив {title, body} и заменяет все секции.
 * orderIndex назначается по позиции в массиве.
 */
export async function PUT(request: NextRequest, ctx: RouteCtx) {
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
      { error: 'Сезонный админ не может редактировать правила продукта' },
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

  let body: { sections?: SectionInput[] }
  try {
    body = (await request.json()) as { sections?: SectionInput[] }
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  if (!Array.isArray(body.sections)) {
    return NextResponse.json(
      { error: 'Поле sections должно быть массивом' },
      { status: 400 },
    )
  }

  if (body.sections.length > MAX_SECTIONS) {
    return NextResponse.json(
      { error: `Максимум ${MAX_SECTIONS} секций` },
      { status: 400 },
    )
  }

  const validated: { title: string; body: string }[] = []
  for (let i = 0; i < body.sections.length; i++) {
    const s = body.sections[i]
    const title = (s.title ?? '').trim()
    const sBody = (s.body ?? '').trim()
    if (!title || title.length > MAX_TITLE) {
      return NextResponse.json(
        { error: `Секция ${i + 1}: заголовок 1–${MAX_TITLE} символов` },
        { status: 400 },
      )
    }
    if (!sBody || sBody.length > MAX_BODY) {
      return NextResponse.json(
        { error: `Секция ${i + 1}: текст 1–${MAX_BODY} символов` },
        { status: 400 },
      )
    }
    validated.push({ title, body: sBody })
  }

  await prisma.$transaction(async (tx) => {
    await tx.bugBountyRulesSection.deleteMany({ where: { productId } })
    if (validated.length > 0) {
      await tx.bugBountyRulesSection.createMany({
        data: validated.map((s, i) => ({
          productId,
          orderIndex: i,
          title: s.title,
          body: s.body,
        })),
      })
    }
  })

  const sections = await prisma.bugBountyRulesSection.findMany({
    where: { productId },
    orderBy: { orderIndex: 'asc' },
    select: {
      id: true,
      orderIndex: true,
      title: true,
      body: true,
      updatedAt: true,
    },
  })

  return NextResponse.json({ ok: true, sections })
}
