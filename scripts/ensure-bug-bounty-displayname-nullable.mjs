/**
 * На проде Prisma могла не применить миграцию
 * 20260602130000_bug_bounty_participant_displayname_optional
 * (колонку помечают applied во время разбора дрейфа SQLite, но SQL по факту не выполняется).
 * Из-за этого "BugBountyParticipant"."displayName" остаётся NOT NULL, и регистрация без
 * «Имени для турнирной таблицы» падает на уровне БД.
 *
 * ВАЖНО: НЕ пересоздаём таблицу через DROP/CREATE. У дочерних таблиц (BugBountyReport,
 * BugBountyMembership, BugBountyAttachmentPart, BugBountyPasswordResetToken) стоит
 * onDelete: Cascade, а DROP TABLE при включённых foreign keys делает неявный DELETE строк,
 * что каскадом сносит все репорты. Поэтому снимаем NOT NULL минимально — правкой описания
 * таблицы в sqlite_master. Это не трогает ни одной строки данных (нулевой риск каскада).
 * Скрипт идемпотентный: если колонка уже nullable, ничего не делает.
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

async function getDisplayNameColumn(client) {
  const rows = await client.$queryRawUnsafe('PRAGMA table_info("BugBountyParticipant");')
  if (!Array.isArray(rows)) return null
  return rows.find((r) => r.name === 'displayName') ?? null
}

const prisma = new PrismaClient()
let needsVerify = false

try {
  const before = await getDisplayNameColumn(prisma)

  if (!before) {
    console.log('[start] ensure-bb-displayname-nullable: table/column not found, skip')
  } else if (Number(before.notnull) === 0) {
    console.log('[start] ensure-bb-displayname-nullable: displayName already nullable')
  } else {
    console.log('[start] ensure-bb-displayname-nullable: displayName is NOT NULL, relaxing constraint...')

    // Правка только текста CREATE TABLE в sqlite_master: снимаем NOT NULL у displayName.
    // Ни одна строка данных не затрагивается, поэтому каскадных удалений быть не может.
    await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe('PRAGMA writable_schema=ON;')
      await tx.$executeRawUnsafe(
        `UPDATE sqlite_master
            SET sql = replace(sql, '"displayName" TEXT NOT NULL', '"displayName" TEXT')
          WHERE type = 'table' AND name = 'BugBountyParticipant';`,
      )
      await tx.$executeRawUnsafe('PRAGMA writable_schema=OFF;')
    })

    needsVerify = true
  }
} catch (err) {
  console.error('[start] ensure-bb-displayname-nullable failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}

// После правки sqlite_master схему нужно перечитать на свежем соединении.
if (needsVerify) {
  const verifier = new PrismaClient()
  try {
    const after = await getDisplayNameColumn(verifier)
    if (after && Number(after.notnull) === 0) {
      console.log('[start] ensure-bb-displayname-nullable: done, displayName is now nullable')
    } else {
      console.error('[start] ensure-bb-displayname-nullable: verification failed', after)
      process.exit(1)
    }
  } catch (err) {
    console.error('[start] ensure-bb-displayname-nullable verify failed:', err)
    process.exit(1)
  } finally {
    await verifier.$disconnect()
  }
}
