# HackPlatform Backend

Backend API для платформы HackPlatform, построенный на FastAPI с использованием Domain-Driven Design (DDD) архитектуры.

## Технологический стек

- **FastAPI** - веб-фреймворк
- **SQLAlchemy** - ORM
- **Alembic** - миграции БД
- **PostgreSQL** - база данных
- **Redis** - кэширование и очереди
- **Celery** - асинхронные задачи
- **Pydantic** - валидация данных

## Архитектура

Проект следует принципам DDD и Clean Architecture:

```
app/
├── core/                    # Ядро приложения (config, database, redis)
├── user/                    # Bounded Context: User
│   ├── domain/              # Доменный слой
│   │   ├── entities/        # Сущности
│   │   └── repositories/    # Абстракции репозиториев
│   ├── application/         # Слой приложения
│   │   ├── use_cases/       # Use cases
│   │   └── dto/             # DTO объекты
│   ├── infrastructure/      # Инфраструктурный слой
│   │   ├── models/          # SQLAlchemy модели
│   │   └── repositories/    # Реализации репозиториев
│   └── presentation/        # Слой представления
│       └── api/             # API endpoints
└── presentation/           # Общие API роутеры
    └── api/
        └── v1/              # API v1
```

## Установка и запуск

### Предварительные требования

- Python 3.11+
- Docker и Docker Compose
- PostgreSQL 15+ (или через Docker)
- Redis (или через Docker)

### 1. Установка зависимостей

```bash
cd backend
python -m venv venv
source venv/bin/activate  # На Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Запуск PostgreSQL и Redis через Docker

```bash
docker-compose up -d
```

Это запустит:
- PostgreSQL на порту 5432
- Redis на порту 6379

### 3. Настройка переменных окружения

Создайте файл `.env` на основе `.env.example`:

```bash
cp .env.example .env
```

Отредактируйте `.env` при необходимости.

### 4. Создание миграций

```bash
# Создать новую миграцию
alembic revision --autogenerate -m "Initial migration"

# Применить миграции
alembic upgrade head
```

### 5. Запуск сервера

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API будет доступен по адресу: http://localhost:8000

### 6. Документация API

После запуска сервера доступна автоматическая документация:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Разработка

### Создание нового Bounded Context

1. Создайте директорию в `app/` (например, `app/competition/`)
2. Следуйте структуре DDD:
   - `domain/` - доменные сущности и репозитории
   - `application/` - use cases и DTO
   - `infrastructure/` - модели БД и реализации репозиториев
   - `presentation/` - API endpoints

### Миграции БД

```bash
# Создать миграцию
alembic revision --autogenerate -m "Description"

# Применить миграции
alembic upgrade head

# Откатить последнюю миграцию
alembic downgrade -1
```

### Тестирование

```bash
# Запуск тестов (когда будут добавлены)
pytest
```

## Интеграция с Frontend (Next.js)

Frontend должен обращаться к API по адресу `http://localhost:8000/api/v1/`.

Пример запроса:

```typescript
const response = await fetch('http://localhost:8000/api/v1/users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    username: 'user',
    name: 'User Name',
  }),
});
```

## Структура базы данных

База данных использует PostgreSQL. Схемы создаются через Alembic миграции.

Основные таблицы:
- `users` - пользователи платформы

## Celery (будущее)

Для асинхронных задач будет использоваться Celery с Redis в качестве брокера.

## Лицензия

MIT
