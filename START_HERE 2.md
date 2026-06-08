# 🚀 Инструкция по запуску проекта

## Шаг 1: Запустить PostgreSQL и Redis (Docker)

**Откройте первый терминал** и выполните:

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
docker-compose up -d
```

Проверьте, что контейнеры запущены:
```bash
docker-compose ps
```

Должны увидеть `postgres` и `redis` в статусе "Up".

---

## Шаг 2: Настроить и запустить FastAPI Backend

**В том же терминале** (или откройте второй терминал):

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend

# 1. Создать виртуальное окружение (только первый раз)
python3 -m venv venv

# 2. Активировать виртуальное окружение
source venv/bin/activate

# 3. Установить зависимости (только первый раз)
pip install -r requirements.txt

# 4. Создать .env файл (только первый раз)
cp .env.example .env

# 5. Создать и применить миграции (только первый раз)
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head

# 6. Запустить FastAPI сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Оставьте этот терминал открытым!** Сервер должен работать.

Проверьте, что сервер запущен: откройте http://localhost:8000/docs в браузере.

---

## Шаг 3: Запустить Next.js Frontend

**Откройте второй терминал** (новое окно терминала) и выполните:

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform

# Убедитесь, что .env.local существует с переменной:
# NEXT_PUBLIC_API_URL=http://localhost:8000

# Запустить Next.js
npm run dev
```

**Оставьте этот терминал открытым!** Frontend должен работать.

Проверьте: откройте http://localhost:3000 в браузере.

---

## Шаг 4: Проверить подключение

Откройте в браузере:
- http://localhost:3000/api-test - тестовая страница для проверки подключения к Backend

---

## 📝 Краткая версия (если уже все настроено)

### Терминал 1 (Backend):
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Терминал 2 (Frontend):
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform
npm run dev
```

---

## ⚠️ Важно

- **Нужны ДВА терминала**: один для Backend, один для Frontend
- Backend должен быть запущен на порту **8000**
- Frontend должен быть запущен на порту **3000**
- PostgreSQL и Redis должны быть запущены через Docker

## 🔍 Проверка

- Backend API: http://localhost:8000/docs
- Frontend: http://localhost:3000
- Тест подключения: http://localhost:3000/api-test
