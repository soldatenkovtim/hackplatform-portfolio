// Идемпотентный сидер продуктов багбаунти.
// Каноничный список живёт здесь, в коде. Хотим новый продукт — добавляем объект
// в PRODUCTS, деплоим, потом запускаем `npm run db:seed-products`.
//
// Что делает скрипт:
//   1. Для каждого продукта апсертит запись по `slug` (обновляет name/description,
//      slug как ключ не меняется).
//   2. Если у продукта НЕТ ни одного сезона — создаёт `initialSeason` из конфига
//      (если он указан). Если сезоны уже есть — НЕ трогает их, чтобы не затереть
//      ручные правки таймингов из админки.
//   3. Никогда не удаляет продукты и сезоны: продукт, выпиленный из конфига, в БД
//      остаётся живым (там данные, репорты, участники). Удалять — вручную из админки
//      после ручной чистки.
//
// Запуск (локально):     DATABASE_URL="file:./prisma/dev.db" node scripts/seed-bug-bounty-products.mjs
// Запуск (на проде):      запускайте после `prisma migrate deploy` в pipeline деплоя.

import crypto from 'node:crypto'
import { PrismaClient } from '@prisma/client'

// Локально DATABASE_URL обычно задан в .env (как делает prisma cli). На проде
// (Coolify и т.п.) переменные приходят из окружения, .env там отсутствует.
// dotenv лежит в devDependencies — пробуем подгрузить, не падаем, если не нашли.
try {
  await import('dotenv/config')
} catch {
  // ok: env уже задан системой
}

/**
 * @typedef {Object} ProductSeed
 * @property {string} slug                         — путь в URL: /bugbounty/<slug>
 * @property {string} name                         — отображаемое имя в шапке/админке
 * @property {string|null} [description]           — короткое описание (опционально)
 * @property {Object} [initialSeason]              — нулевой сезон, создаётся только если у продукта 0 сезонов
 * @property {string} initialSeason.slug
 * @property {string} initialSeason.name
 * @property {string} initialSeason.startsAt       — ISO-строка (UTC)
 * @property {string|null} [initialSeason.endsAt]  — ISO-строка или null (открытый сезон)
 */

/** @type {ProductSeed[]} */
const PRODUCTS = [
  {
    // HackPlatform X — приложение «Дневник трейдера». Корневой /bugbounty редиректит сюда.
    // Slug `finam-trade` намеренно НЕ занимаем — он остаётся свободным под будущий
    // отдельный продукт «HackPlatform Trade» (приложение HackPlatform Trade).
    slug: 'core-platform',
    name: 'HackPlatform X',
    description: 'Багбаунти по приложению «Дневник трейдера»',
    // Сезон 1 уже существует (создан миграцией 20260430160000 + переименован миграцией
    // 20260430180000). Тайминги (endsAt 10 мая, следующий сезон 13 мая — 13 июня)
    // выставляются вручную через /admin/bug-bounty/core-platform.
    initialSeason: {
      slug: 'season-1',
      name: 'Сезон 1',
      startsAt: '2026-04-01T00:00:00.000Z',
      endsAt: null,
    },
  },

  {
    slug: 'strategy-lab',
    name: 'StrategyLab',
    description: 'Багбаунти по продукту StrategyLab',
    initialSeason: {
      slug: 'season-1',
      name: 'Сезон 1',
      startsAt: '2026-06-01T00:00:00.000Z',
      endsAt: '2026-07-01T00:00:00.000Z',
    },
  },
]

function makePrisma() {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL не задан. Пример: DATABASE_URL="file:./prisma/dev.db" node scripts/seed-bug-bounty-products.mjs')
  }
  return new PrismaClient({ datasources: { db: { url } } })
}

function randomId() {
  return crypto.randomBytes(12).toString('hex')
}

async function main() {
  const prisma = makePrisma()
  let createdProducts = 0
  let updatedProducts = 0
  let createdSeasons = 0

  try {
    for (const seed of PRODUCTS) {
      if (!seed.slug || !seed.name) {
        throw new Error(`Невалидная запись в PRODUCTS: ${JSON.stringify(seed)}`)
      }

      const existing = await prisma.bugBountyProduct.findUnique({
        where: { slug: seed.slug },
        select: { id: true, name: true, description: true, _count: { select: { seasons: true } } },
      })

      let product
      if (!existing) {
        product = await prisma.bugBountyProduct.create({
          data: {
            id: randomId(),
            slug: seed.slug,
            name: seed.name,
            description: seed.description ?? null,
          },
          select: { id: true, slug: true, name: true },
        })
        createdProducts += 1
        console.log(`[seed] created product ${product.slug} (${product.id})`)
      } else {
        const needsUpdate =
          existing.name !== seed.name || (existing.description ?? null) !== (seed.description ?? null)
        if (needsUpdate) {
          product = await prisma.bugBountyProduct.update({
            where: { slug: seed.slug },
            data: { name: seed.name, description: seed.description ?? null },
            select: { id: true, slug: true, name: true },
          })
          updatedProducts += 1
          console.log(`[seed] updated product ${product.slug} (${product.id})`)
        } else {
          product = { id: existing.id, slug: seed.slug, name: existing.name }
        }
      }

      // initialSeason создаём ТОЛЬКО при пустом списке сезонов, чтобы не воевать с админкой.
      if (seed.initialSeason) {
        const seasonsCount = existing?._count.seasons ?? 0
        if (seasonsCount === 0) {
          const startsAt = new Date(seed.initialSeason.startsAt)
          const endsAt = seed.initialSeason.endsAt ? new Date(seed.initialSeason.endsAt) : null
          if (Number.isNaN(startsAt.getTime())) {
            throw new Error(`Невалидный startsAt у сезона ${seed.slug}/${seed.initialSeason.slug}`)
          }
          if (endsAt && Number.isNaN(endsAt.getTime())) {
            throw new Error(`Невалидный endsAt у сезона ${seed.slug}/${seed.initialSeason.slug}`)
          }
          await prisma.bugBountySeason.create({
            data: {
              id: randomId(),
              productId: product.id,
              slug: seed.initialSeason.slug,
              name: seed.initialSeason.name,
              startsAt,
              endsAt,
            },
          })
          createdSeasons += 1
          console.log(
            `[seed] created season ${product.slug}/${seed.initialSeason.slug} (${startsAt.toISOString()} → ${endsAt ? endsAt.toISOString() : 'open'})`,
          )
        }
      }
    }

    console.log(
      `[seed] done. products: ${createdProducts} created, ${updatedProducts} updated; seasons: ${createdSeasons} created.`,
    )
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((e) => {
  console.error('[seed] failed:', e)
  process.exit(1)
})
