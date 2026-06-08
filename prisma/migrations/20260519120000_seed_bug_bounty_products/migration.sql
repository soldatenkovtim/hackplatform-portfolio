-- Идемпотентный сид продуктов и нулевых сезонов (как scripts/seed-bug-bounty-products.mjs).
-- На проде migrate deploy создаёт таблицы, но без этой миграции core-platform/strategy-lab отсутствуют —
-- register отдавал 404 «Неизвестный продукт».

INSERT INTO "BugBountyProduct" ("id", "slug", "name", "description", "createdAt", "updatedAt")
SELECT 'bbprod_core-platform', 'core-platform', 'HackPlatform X', 'Багбаунти по приложению «Дневник трейдера»', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "BugBountyProduct" WHERE "slug" = 'core-platform');

INSERT INTO "BugBountyProduct" ("id", "slug", "name", "description", "createdAt", "updatedAt")
SELECT 'bbprod_strategy-lab', 'strategy-lab', 'StrategyLab', 'Багбаунти по продукту StrategyLab', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "BugBountyProduct" WHERE "slug" = 'strategy-lab');

INSERT INTO "BugBountySeason" ("id", "productId", "slug", "name", "startsAt", "endsAt", "createdAt", "updatedAt")
SELECT
  'bbseason_core-platform_1',
  p."id",
  'season-1',
  'Сезон 1',
  '2026-04-01 00:00:00',
  NULL,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "BugBountyProduct" p
WHERE p."slug" = 'core-platform'
  AND NOT EXISTS (SELECT 1 FROM "BugBountySeason" s WHERE s."productId" = p."id");

INSERT INTO "BugBountySeason" ("id", "productId", "slug", "name", "startsAt", "endsAt", "createdAt", "updatedAt")
SELECT
  'bbseason_strategy-lab_1',
  p."id",
  'season-1',
  'Сезон 1',
  '2026-04-01 00:00:00',
  NULL,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "BugBountyProduct" p
WHERE p."slug" = 'strategy-lab'
  AND NOT EXISTS (SELECT 1 FROM "BugBountySeason" s WHERE s."productId" = p."id");
