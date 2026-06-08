-- Legacy bug: lastSeenAt was written as unix milliseconds (digit-only string).
-- Prisma then could not hydrate a Date; API code calling .toISOString() threw 500.
UPDATE "User"
SET "lastSeenAt" = datetime(CAST("lastSeenAt" AS INTEGER) / 1000, 'unixepoch')
WHERE typeof("lastSeenAt") = 'text'
  AND "lastSeenAt" GLOB '[0-9]*'
  AND length("lastSeenAt") >= 13;
