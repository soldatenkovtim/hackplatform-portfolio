# DDD Архитектура платформы для хакатонов/соревнований

## Описание продукта
Platform for online hackathons, data analysis competitions, and ML projects в стиле Collab.HackPlatform и Kaggle.

Подробное описание продукта см. в [PRD](./prd-hackathon-platform.md).

## Технический стек
- **Backend**: FastAPI, SQLAlchemy, Alembic, Celery, Celery Beat, Redis, PostgreSQL
- **Frontend**: Next.js
- **Авторизация**: NextAuth.js (credentials)
- **Real-time**: WebSockets

## Структура репозитория (актуально)

- **Frontend** живёт в **`src/` в корне** репозитория (рядом с `package.json`). Дубликата приложения в `Desktop/hackplatform/` больше нет; при необходимости там только симлинк на корень для деплоя.
- **Backend** — каталог **`backend/`** в корне.
- Правки и коммиты делать из **корня клона**; локальный запуск: `./update.sh` или `npm run dev` из корня.