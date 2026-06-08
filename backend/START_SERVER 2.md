# 🚀 Как запустить Backend сервер

## Способ 1: Использовать скрипт (самый простой)

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
./start.sh
```

## Способ 2: Вручную

```bash
cd /Users/timursoldatenkov/Desktop/hackplatform/backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Что должно произойти:

После запуска вы увидите:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

## Проверка:

1. Откройте в браузере: http://localhost:8000/docs
2. Или проверьте: http://localhost:8000/health

## ⚠️ Важно:

- **Оставьте этот терминал открытым!** Сервер должен работать постоянно
- Для Frontend откройте **другой терминал** и запустите `npm run dev`
- Для остановки сервера нажмите `Ctrl+C`
