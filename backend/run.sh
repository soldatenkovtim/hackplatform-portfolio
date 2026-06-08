#!/bin/bash

# Скрипт для запуска FastAPI сервера с диагностикой

cd "$(dirname "$0")"

echo "🔍 Проверка окружения..."
echo ""

# Проверка виртуального окружения
if [ ! -d "venv" ]; then
    echo "❌ Виртуальное окружение не найдено!"
    echo "   Создайте его: python3 -m venv venv"
    exit 1
fi

# Активировать виртуальное окружение
source venv/bin/activate

# Проверка зависимостей
echo "📦 Проверка зависимостей..."
python -c "import fastapi; import uvicorn; print('   ✅ Зависимости установлены')" 2>/dev/null || {
    echo "   ❌ Зависимости не установлены!"
    echo "   Установите: pip install -r requirements.txt"
    exit 1
}

# Проверка приложения
echo "🔧 Проверка приложения..."
python test_server.py || {
    echo "   ❌ Error в приложении!"
    exit 1
}

echo ""
echo "🚀 Запуск сервера..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📍 URL: http://localhost:8000"
echo "📚 Swagger UI: http://localhost:8000/docs"
echo "💚 Health Check: http://localhost:8000/health"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Для остановки нажмите Ctrl+C"
echo ""

# Запустить сервер
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
