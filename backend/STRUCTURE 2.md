# Структура Backend проекта

## Обзор

Backend построен на FastAPI с использованием Domain-Driven Design (DDD) архитектуры и Clean Architecture принципов.

## Структура директорий

```
backend/
├── alembic/                    # Миграции базы данных
│   ├── env.py                 # Конфигурация Alembic
│   └── script.py.mako         # Шаблон для миграций
├── app/                        # Основное приложение
│   ├── core/                  # Ядро приложения
│   │   ├── config.py          # Настройки (Pydantic Settings)
│   │   ├── database.py        # SQLAlchemy настройки
│   │   └── redis.py           # Redis клиент
│   ├── user/                  # Bounded Context: User
│   │   ├── domain/            # Доменный слой
│   │   │   ├── entities/      # Доменные сущности
│   │   │   │   └── user.py    # User entity
│   │   │   └── repositories/  # Абстракции репозиториев
│   │   │       └── user_repository.py
│   │   ├── application/       # Слой приложения
│   │   │   ├── dto/           # Data Transfer Objects
│   │   │   │   └── user_dto.py
│   │   │   └── use_cases/     # Use Cases (бизнес-логика)
│   │   │       ├── create_user.py
│   │   │       └── get_user.py
│   │   ├── infrastructure/    # Инфраструктурный слой
│   │   │   ├── models/        # SQLAlchemy модели
│   │   │   │   └── user_model.py
│   │   │   └── repositories/  # Реализации репозиториев
│   │   │       └── database_user_repository.py
│   │   └── presentation/      # Слой представления
│   │       └── api/           # API endpoints
│   │           └── users.py
│   ├── presentation/           # Общие API роутеры
│   │   └── api/
│   │       └── v1/            # API версия 1
│   │           ├── __init__.py
│   │           ├── health.py
│   │           └── auth.py
│   └── main.py                # Точка входа FastAPI
├── docker-compose.yml         # Docker конфигурация (PostgreSQL, Redis)
├── requirements.txt           # Python зависимости
├── alembic.ini               # Конфигурация Alembic
├── pyproject.toml            # Python проект конфигурация
├── Makefile                  # Полезные команды
├── README.md                 # Документация
├── QUICKSTART.md             # Быстрый старт
└── .env.example              # Пример переменных окружения
```

## Архитектурные слои

### 1. Domain Layer (Доменный слой)
- **Entities**: Бизнес-сущности с бизнес-логикой
- **Repositories**: Абстракции для работы с данными (интерфейсы)

### 2. Application Layer (Слой приложения)
- **Use Cases**: Бизнес-сценарии использования
- **DTO**: Объекты для передачи данных между слоями

### 3. Infrastructure Layer (Инфраструктурный слой)
- **Models**: SQLAlchemy модели для БД
- **Repositories**: Реализации репозиториев для работы с БД

### 4. Presentation Layer (Слой представления)
- **API**: FastAPI endpoints (контроллеры)

## Принципы

1. **Dependency Inversion**: Внутренние слои не зависят от внешних
2. **Separation of Concerns**: Каждый слой имеет свою ответственность
3. **Bounded Contexts**: Каждый домен (user, competition, etc.) - отдельный контекст
4. **Clean Architecture**: Зависимости направлены внутрь

## Добавление нового Bounded Context

Для добавления нового домена (например, `competition`):

1. Создайте структуру:
```
app/competition/
├── domain/
│   ├── entities/
│   └── repositories/
├── application/
│   ├── dto/
│   └── use_cases/
├── infrastructure/
│   ├── models/
│   └── repositories/
└── presentation/
    └── api/
```

2. Создайте модели в `infrastructure/models/`
3. Добавьте импорт моделей в `alembic/env.py`
4. Создайте миграцию: `alembic revision --autogenerate -m "Add competition"`
5. Добавьте роутер в `app/presentation/api/v1/__init__.py`

## Примеры

### Создание Use Case

```python
# app/competition/application/use_cases/create_competition.py
class CreateCompetitionUseCase:
    def __init__(self, repository: CompetitionRepository):
        self._repository = repository
    
    async def execute(self, dto: CompetitionCreateDTO) -> Competition:
        # Бизнес-логика
        competition = Competition(...)
        return await self._repository.create(competition)
```

### Создание API Endpoint

```python
# app/competition/presentation/api/competitions.py
@router.post("/", response_model=CompetitionResponseDTO)
async def create_competition(
    dto: CompetitionCreateDTO,
    db: AsyncSession = Depends(get_db),
):
    repository = DatabaseCompetitionRepository(db)
    use_case = CreateCompetitionUseCase(repository)
    competition = await use_case.execute(dto)
    return CompetitionResponseDTO.from_entity(competition)
```
