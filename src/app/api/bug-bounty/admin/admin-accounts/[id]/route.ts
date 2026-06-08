import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import { hashPassword } from '@/shared/lib/bug-bounty/password'



export const dynamic = 'force-dynamic'
const MIN_PASSWORD = 8

type RouteCtx = { params: Promise<{ id: string }> }

type PatchBody = { password?: string }

async function loadAccount(id: string) {
  return prisma.bugBountyAdminAccount.findUnique({
    where: { id },
    select: {
      id: true,
      scopeKind: true,
      productId: true,
      seasonId: true,
    },
  })
}

/**
 * Сброс пароля дочернему админу. Доступ:
 * - root — любому админу,
 * - продуктовый админ — любому админу в своём продукте.
 * Сезонные админы не могут менять чужие пароли.
 */
export async function PATCH(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  if (scope.kind === 'season') {
    return NextResponse.json({ error: 'Нет прав' }, { status: 403 })
  }

  const { id } = await ctx.params
  if (!id) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  const account = await loadAccount(id)
  if (!account) {
    return NextResponse.json({ error: 'Админ не найден' }, { status: 404 })
  }
  if (!scopeAllows(scope, { productId: account.productId })) {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
  }

  let body: PatchBody
  try {
    body = (await request.json()) as PatchBody
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const password = body.password ?? ''
  if (password.length < MIN_PASSWORD) {
    return NextResponse.json(
      { error: `Пароль не короче ${MIN_PASSWORD} символов` },
      { status: 400 },
    )
  }

  const passwordHash = await hashPassword(password)
  await prisma.bugBountyAdminAccount.update({
    where: { id },
    data: { passwordHash },
  })
  return NextResponse.json({ ok: true })
}

/**
 * Удаление дочернего админа. Доступно ТОЛЬКО корневому админу — продуктовые/сезонные
 * админы не должны менять состав модераторов. Сессия удалённой учётки моментально
 * становится невалидной, потому что resolveBugBountyModerationScope сверяет cookie.adminId
 * с записью в БД.
 */
export async function DELETE(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  if (scope.kind !== 'root') {
    return NextResponse.json(
      { error: 'Удалять админов может только корневой админ' },
      { status: 403 },
    )
  }

  const { id } = await ctx.params
  if (!id) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  const account = await loadAccount(id)
  if (!account) {
    return NextResponse.json({ error: 'Админ не найден' }, { status: 404 })
  }

  await prisma.bugBountyAdminAccount.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
