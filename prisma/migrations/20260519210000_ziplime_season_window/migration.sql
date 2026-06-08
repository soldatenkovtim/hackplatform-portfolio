-- StrategyLab: календарное окно сезона (июнь–июль). Участие до старта — через membership в этом сезоне;
-- отправка багов — только пока сезон активен по датам.
UPDATE "BugBountySeason"
SET
  "startsAt" = '2026-06-01 00:00:00',
  "endsAt" = '2026-07-01 00:00:00',
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'bbseason_strategy-lab_1';
