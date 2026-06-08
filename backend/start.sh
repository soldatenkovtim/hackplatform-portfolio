#!/bin/bash

# Скрипт для запуска FastAPI сервера

cd "$(dirname "$0")"

# Проверка виртуального окружения
if [ ! -d "venv" ]; then
    echo "❌ Виртуальное окружение не найдено!"
    exit 1
fi

# Активировать виртуальное окружение
source venv/bin/activate

# Проверка приложения перед запуском
echo "🔍 Проверка приложения..."
python test_server.py 2>/dev/null || {
    echo "⚠️  Предупреждение: возможны проблемы с приложением"
}

# Запустить сервер
echo ""
echo "🚀 Запуск FastAPI сервера..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📍 URL: http://localhost:8000"
echo "📚 Swagger UI: http://localhost:8000/docs"
echo "💚 Health Check: http://localhost:8000/health"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Для остановки нажмите Ctrl+C"
echo ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
