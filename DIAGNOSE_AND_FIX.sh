#!/bin/bash

# Полная диагностика и исправление проблем

cd "$(dirname "$0")"

echo "🔍 ПОЛНАЯ ДИАГНОСТИКА СИСТЕМЫ"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 1. Проверка Backend
echo "1️⃣  ПРОВЕРКА BACKEND"
echo "──────────────────────────────────────────────────────"

cd backend

# Проверка виртуального окружения
if [ ! -d "venv" ]; then
    echo "❌ Виртуальное окружение не найдено"
    echo "   Создаю виртуальное окружение..."
    python3 -m venv venv
    echo "✅ Виртуальное окружение создано"
fi

# Активация и проверка зависимостей
source venv/bin/activate
if ! python -c "import fastapi, uvicorn" 2>/dev/null; then
    echo "❌ Зависимости не установлены"
    echo "   Устанавливаю зависимости..."
    pip install -r requirements.txt
    echo "✅ Зависимости установлены"
else
    echo "✅ Зависимости установлены"
fi

# Проверка .env файла
if [ ! -f ".env" ]; then
    echo "❌ .env файл не найден"
    if [ -f ".env.example" ]; then
        echo "   Копирую .env.example в .env..."
        cp .env.example .env
        echo "⚠️  ВАЖНО: Отредактируйте .env и установите SECRET_KEY!"
    else
        echo "❌ .env.example также не найден"
    fi
else
    echo "✅ .env файл найден"
    if ! grep -q "SECRET_KEY=" .env || grep -q "SECRET_KEY=your-secret-key" .env; then
        echo "⚠️  SECRET_KEY не установлен или имеет значение по умолчанию"
        echo "   Генерирую SECRET_KEY..."
        SECRET_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(32))")
        if grep -q "SECRET_KEY=" .env; then
            sed -i '' "s/SECRET_KEY=.*/SECRET_KEY=$SECRET_KEY/" .env
        else
            echo "SECRET_KEY=$SECRET_KEY" >> .env
        fi
        echo "✅ SECRET_KEY установлен"
    else
        echo "✅ SECRET_KEY установлен"
    fi
fi

# Проверка конфигурации
echo ""
echo "   Проверка конфигурации..."
if python -c "from app.core.config import settings; print('OK')" 2>&1 | grep -q "OK"; then
    echo "✅ Конфигурация загружается корректно"
else
    ERROR=$(python -c "from app.core.config import settings" 2>&1)
    echo "❌ Error загрузки конфигурации:"
    echo "   $ERROR"
fi

cd ..

echo ""
echo "2️⃣  ПРОВЕРКА FRONTEND"
echo "──────────────────────────────────────────────────────"

# Проверка node_modules
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules не найден"
    echo "   Устанавливаю зависимости..."
    npm install
    echo "✅ Зависимости установлены"
else
    echo "✅ node_modules существует"
fi

# Проверка .env.local
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local не найден"
    echo "   Создаю .env.local..."
    cat > .env.local << EOF
# NextAuth Secret
NEXTAUTH_SECRET=zOnDc867WQ+FuGLYtRN4Lytj35YwD1G6yJJkyszEH0g=

# NextAuth URL
NEXTAUTH_URL=http://localhost:3000

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000
EOF
    echo "✅ .env.local создан"
else
    echo "✅ .env.local найден"
    if ! grep -q "NEXT_PUBLIC_API_URL" .env.local; then
        echo "   Добавляю NEXT_PUBLIC_API_URL..."
        echo "NEXT_PUBLIC_API_URL=http://localhost:8000" >> .env.local
        echo "✅ NEXT_PUBLIC_API_URL добавлен"
    fi
fi

echo ""
echo "3️⃣  ПРОВЕРКА ПОРТОВ"
echo "──────────────────────────────────────────────────────"

# Остановка процессов на портах
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "⚠️  Порт 3000 занят, останавливаю процесс..."
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 2
    echo "✅ Порт 3000 освобожден"
else
    echo "✅ Порт 3000 свободен"
fi

if lsof -ti:8000 > /dev/null 2>&1; then
    echo "⚠️  Порт 8000 занят, останавливаю процесс..."
    kill -9 $(lsof -ti:8000) 2>/dev/null
    sleep 2
    echo "✅ Порт 8000 освобожден"
else
    echo "✅ Порт 8000 свободен"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ДИАГНОСТИКА ЗАВЕРШЕНА"
echo ""
echo "📋 ИНСТРУКЦИЯ ПО ЗАПУСКУ:"
echo ""
echo "Откройте ДВА терминала:"
echo ""
echo "Терминал 1 (Backend):"
echo "  cd $(pwd)/backend"
echo "  source venv/bin/activate"
echo "  uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
echo ""
echo "Терминал 2 (Frontend):"
echo "  cd $(pwd)"
echo "  npm run dev"
echo ""
echo "Или используйте готовые скрипты:"
echo "  ./start-backend.sh   (в одном терминале)"
echo "  ./start-frontend.sh  (в другом терминале)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
