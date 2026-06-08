-- StrategyLab: сезон в сиде начинался 2026-06-01 — до этой даты enroll и кабинет не работали.
-- Выравниваем с HackPlatform X: активный сезон с апреля, без даты окончания.
UPDATE "BugBountySeason"
SET
  "startsAt" = '2026-04-01 00:00:00',
  "endsAt" = NULL,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'bbseason_strategy-lab_1';
