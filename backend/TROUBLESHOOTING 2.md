# 🔧 Решение проблем

## Проблема: "Page not found" на /docs

### Причина 1: Сервер не запущен

**Решение:**
1. Откройте терминал
2. Выполните:
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
./run.sh
```

### Причина 2: Сервер запущен на другом порту

**Проверка:**
```bash
lsof -i :8000
```

Если порт занят другим процессом, либо остановите его, либо используйте другой порт:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

### Причина 3: Error при запуске

**Проверка:**
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
python test_server.py
```

Если есть ошибки, они будут показаны.

## Проблема: "Failed to fetch" в Frontend

### Причина: Backend не запущен

**Решение:**
1. Убедитесь, что backend запущен (см. выше)
2. Проверьте, что в `.env.local` указано:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```
3. Перезапустите Next.js сервер после изменения .env.local

## Проблема: Ошибки импорта

**Решение:**
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
pip install -r requirements.txt
```

## Проблема: База данных

Если используете SQLite (по умолчанию), файл `hackplatform.db` должен быть в директории `backend/`.

Если файла нет:
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
alembic upgrade head
```

## Быстрая проверка

Выполните все команды по порядку:

```bash
# 1. Перейти в директорию backend
cd /Users/timursoldatenkov/Desktop/hackplatform/backend

# 2. Активировать окружение
source venv/bin/activate

# 3. Проверить приложение
python test_server.py

# 4. Запустить сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Если все шаги прошли успешно, откройте http://localhost:8000/docs
