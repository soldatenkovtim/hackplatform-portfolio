# 🚀 Быстрая настройка

## Текущий статус

✅ Python виртуальное окружение создано  
✅ Зависимости установлены  
✅ .env файл создан  
❌ Docker не установлен  
❓ PostgreSQL - нужно проверить

## Что делать дальше?

### Вариант 1: Установить Docker Desktop (рекомендуется)

1. Скачайте Docker Desktop для macOS: https://www.docker.com/products/docker-desktop
2. Установите и запустите Docker Desktop
3. Затем выполните:
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
docker-compose up -d
```

### Вариант 2: Использовать локальный PostgreSQL

Если PostgreSQL уже установлен:
```bash
# Создать базу данных
createdb hackplatform_db

# Обновить .env файл с вашими учетными данными
```

### Вариант 3: Временно использовать SQLite

Для быстрого старта можно использовать SQLite (не требует установки БД):

1. Обновите `.env`:
```
DATABASE_URL=sqlite+aiosqlite:///./hackplatform.db
SYNC_DATABASE_URL=sqlite:///./hackplatform.db
```

2. Установите aiosqlite:
```bash
source venv/bin/activate
pip install aiosqlite
```

3. Обновите `app/core/database.py` для поддержки SQLite

## После настройки БД

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate

# Создать миграции
alembic revision --autogenerate -m "Initial migration"

# Применить миграции
alembic upgrade head

# Запустить сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
