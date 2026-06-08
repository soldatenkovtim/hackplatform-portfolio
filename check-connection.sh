#!/bin/bash

# Скрипт для проверки подключения Frontend к Backend

echo "🔍 Проверка подключения..."
echo ""

# Проверка Backend
echo "1. Проверка Backend (порт 8000):"
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "   ✅ Backend запущен и отвечает"
    curl -s http://localhost:8000/health | python3 -m json.tool 2>/dev/null || curl -s http://localhost:8000/health
else
    echo "   ❌ Backend НЕ запущен или не отвечает"
    echo "   Запустите: cd backend && source venv/bin/activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
fi

echo ""

# Проверка Frontend
echo "2. Проверка Frontend (порт 3000):"
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "   ✅ Frontend запущен и отвечает"
else
    echo "   ❌ Frontend НЕ запущен или не отвечает"
    echo "   Запустите: npm run dev"
fi

echo ""

# Проверка переменных окружения
echo "3. Проверка конфигурации:"
if [ -f ".env.local" ]; then
    echo "   ✅ .env.local найден"
    if grep -q "NEXT_PUBLIC_API_URL" .env.local; then
        API_URL=$(grep "NEXT_PUBLIC_API_URL" .env.local | cut -d'=' -f2)
        echo "   API URL: $API_URL"
    else
        echo "   ⚠️  NEXT_PUBLIC_API_URL не найден в .env.local"
    fi
else
    echo "   ❌ .env.local не найден"
fi

echo ""

# Проверка CORS
echo "4. Проверка CORS в Backend:"
if [ -f "backend/app/core/config.py" ]; then
    if grep -q "CORS_ORIGINS.*localhost:3000" backend/app/core/config.py; then
        echo "   ✅ CORS настроен для localhost:3000"
    else
        echo "   ⚠️  CORS может быть не настроен правильно"
    fi
else
    echo "   ❌ Файл конфигурации не найден"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
