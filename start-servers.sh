#!/bin/bash

# Скрипт для запуска Frontend и Backend серверов
# Использование: ./start-servers.sh

cd "$(dirname "$0")"

echo "🚀 Запуск серверов HackPlatform..."
echo ""

# Проверка и остановка старых процессов
echo "🔍 Проверка портов..."
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "⚠️  Останавливаю процесс на порту 3000..."
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 2
fi

if lsof -ti:8000 > /dev/null 2>&1; then
    echo "⚠️  Останавливаю процесс на порту 8000..."
    kill -9 $(lsof -ti:8000) 2>/dev/null
    sleep 2
fi

# Запуск Backend
echo ""
echo "🔧 Запуск Backend (FastAPI) на порту 8000..."
cd backend
if [ -d "venv" ]; then
    source venv/bin/activate
    uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 &
    BACKEND_PID=$!
    echo "✅ Backend запущен (PID: $BACKEND_PID)"
    echo "   API: http://localhost:8000"
    echo "   Docs: http://localhost:8000/docs"
else
    echo "❌ Виртуальное окружение не найдено в backend/"
    echo "   Создайте его: cd backend && python3 -m venv venv"
    exit 1
fi

# Возврат в корень проекта
cd ..

# Запуск Frontend
echo ""
echo "🎨 Запуск Frontend (Next.js) на порту 3000..."
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend запущен (PID: $FRONTEND_PID)"
echo "   URL: http://localhost:3000"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Серверы запущены!"
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend API: http://localhost:8000"
echo "📍 API Docs: http://localhost:8000/docs"
echo ""
echo "Для остановки нажмите Ctrl+C или выполните:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Ожидание
wait
