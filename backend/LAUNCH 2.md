# 🚀 ЗАПУСК BACKEND СЕРВЕРА

## ⚠️ ВАЖНО: Backend должен быть запущен!

Без запущенного backend сервера Frontend не сможет подключиться.

## Шаг 1: Откройте новый терминал

**Не закрывайте терминал с Frontend!** Откройте **НОВЫЙ** терминал.

## Шаг 2: Запустите Backend

Выполните одну из команд:

### Вариант A: Использовать скрипт (проще)
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
./start.sh
```

### Вариант B: Вручную
```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Шаг 3: Проверьте, что сервер запустился

Вы должны увидеть:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Application startup complete.
```

## Шаг 4: Проверьте в браузере

Откройте: http://localhost:8000/docs

Должна открыться страница Swagger UI с документацией API.

## Шаг 5: Вернитесь на Frontend

Теперь на странице http://localhost:3000/api-test нажмите "Проверить Health Check" - должно работать!

## ⚠️ Помните:

- **Два терминала должны быть открыты:**
  - Терминал 1: Frontend (`npm run dev`) - порт 3000
  - Терминал 2: Backend (`uvicorn ...`) - порт 8000

- **Не закрывайте терминалы!** Оба сервера должны работать одновременно.

- Для остановки нажмите `Ctrl+C` в соответствующем терминале.
