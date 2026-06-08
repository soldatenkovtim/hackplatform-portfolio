# Быстрый старт Backend

## Шаг 1: Установка зависимостей

```bash
# Создать виртуальное окружение
python -m venv venv

# Активировать виртуальное окружение
# На macOS/Linux:
source venv/bin/activate
# На Windows:
venv\Scripts\activate

# Установить зависимости
pip install -r requirements.txt
```

## Шаг 2: Запуск PostgreSQL и Redis

```bash
# Запустить Docker контейнеры
docker-compose up -d

# Проверить, что контейнеры запущены
docker-compose ps
```

## Шаг 3: Настройка переменных окружения

```bash
# Скопировать пример файла
cp .env.example .env

# Отредактировать .env (опционально, значения по умолчанию должны работать)
```

## Шаг 4: Создание и применение миграций

```bash
# Создать первую миграцию
alembic revision --autogenerate -m "Initial migration"

# Применить миграции
alembic upgrade head
```

## Шаг 5: Запуск сервера

```bash
# Запустить FastAPI сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Проверка работы

1. Откройте http://localhost:8000/docs - Swagger UI
2. Откройте http://localhost:8000/health - Health check
3. Попробуйте создать пользователя через API:
   ```bash
   curl -X POST "http://localhost:8000/api/v1/users/" \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "username": "testuser",
       "name": "Test User"
     }'
   ```

## Полезные команды

```bash
# Остановить Docker контейнеры
docker-compose down

# Просмотреть логи
docker-compose logs -f

# Откатить последнюю миграцию
alembic downgrade -1

# Создать новую миграцию
alembic revision --autogenerate -m "Description"
```

## Troubleshooting

### Проблема: Не могу подключиться к PostgreSQL

**Решение**: Убедитесь, что Docker контейнер запущен:
```bash
docker-compose ps
docker-compose up -d postgres
```

### Проблема: Error при применении миграций

**Решение**: Убедитесь, что DATABASE_URL в .env правильный:
```
DATABASE_URL=postgresql+asyncpg://hackplatform:hackplatform_dev@localhost:5432/hackplatform_db
SYNC_DATABASE_URL=postgresql://hackplatform:hackplatform_dev@localhost:5432/hackplatform_db
```

### Проблема: Порт 8000 уже занят

**Решение**: Используйте другой порт:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```
