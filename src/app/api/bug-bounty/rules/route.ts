import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'

export const dynamic = 'force-dynamic'

/**
 * GET /api/bug-bounty/rules?productSlug=core-platform
 * Публичный эндпоинт: возвращает кастомные правила продукта.
 * Если для продукта нет кастомных секций — возвращает пустой массив (клиент покажет дефолтные).
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('productSlug')?.trim().toLowerCase()
  if (!slug) {
    return NextResponse.json({ error: 'productSlug обязателен' }, { status: 400 })
  }

  const product = await prisma.bugBountyProduct.findUnique({
    where: { slug },
    select: { id: true },
  })

  if (!product) {
    return NextResponse.json({ sections: [] })
  }

  const sections = await prisma.bugBountyRulesSection.findMany({
    where: { productId: product.id },
    orderBy: { orderIndex: 'asc' },
    select: {
      orderIndex: true,
      title: true,
      body: true,
    },
  })

  return NextResponse.json({ sections })
}
