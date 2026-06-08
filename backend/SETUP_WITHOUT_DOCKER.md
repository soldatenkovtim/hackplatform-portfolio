# Настройка без Docker

Если Docker не установлен, можно использовать локальный PostgreSQL или SQLite для разработки.

## Вариант 1: Локальный PostgreSQL

Если у вас установлен PostgreSQL локально:

1. Создайте базу данных:
```bash
createdb hackplatform_db
```

2. Обновите `.env`:
```
DATABASE_URL=postgresql+asyncpg://ваш_пользователь:ваш_пароль@localhost:5432/hackplatform_db
SYNC_DATABASE_URL=postgresql://ваш_пользователь:ваш_пароль@localhost:5432/hackplatform_db
```

## Вариант 2: SQLite (для быстрого старта)

Для разработки можно временно использовать SQLite:

1. Обновите `app/core/database.py`:
```python
# Вместо PostgreSQL используйте SQLite
DATABASE_URL = "sqlite+aiosqlite:///./hackplatform.db"
SYNC_DATABASE_URL = "sqlite:///./hackplatform.db"
```

2. Установите aiosqlite:
```bash
pip install aiosqlite
```

## Вариант 3: Установить Docker Desktop

Рекомендуется установить Docker Desktop для macOS:
1. Скачайте с https://www.docker.com/products/docker-desktop
2. Установите и запустите
3. Затем выполните: `docker-compose up -d`
