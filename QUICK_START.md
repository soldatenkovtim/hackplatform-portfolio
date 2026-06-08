# 🚀 Быстрый запуск серверов

## Проблема: "Connection failed"

**Причина:** Серверы не запущены.

## Решение: Запустите оба сервера

### Шаг 1: Откройте ДВА терминала

### Шаг 2: Терминал 1 - Backend

```bash
cd /Users/kuchuch/Desktop/hackplatform/backend
source venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Дождитесь сообщения:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

### Шаг 3: Терминал 2 - Frontend

```bash
cd /Users/kuchuch/Desktop/hackplatform
npm run dev
```

**Дождитесь сообщения:**
```
▲ Next.js 14.0.0
- Local:        http://127.0.0.1:3000
✓ Ready in X seconds
```

## Проверка

1. **Backend:** Откройте http://localhost:8000/health
   - Должно показать: `{"status":"healthy"}`

2. **Frontend:** Откройте http://localhost:3000
   - Должна загрузиться главная страница

3. **Тест подключения:** Откройте http://localhost:3000/api-test
   - Нажмите "Проверить Health Check"
   - Должно показать: ✅ Подключение успешно!

## ⚠️ Важно

- **НЕ закрывайте терминалы** пока работают серверы
- Оба сервера должны работать **одновременно**
- Если видите ошибку - проверьте, что оба сервера запущены

## Диагностика

Запустите скрипт проверки:
```bash
./check-connection.sh
```

Он покажет, что именно не работает.
