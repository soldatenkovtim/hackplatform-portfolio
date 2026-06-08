#!/bin/bash

# Скрипт для запуска dev-сервера Next.js

cd "$(dirname "$0")"

# Инициализация nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден. Установите Node.js через nvm:"
    echo "   source ~/.nvm/nvm.sh && nvm install --lts"
    exit 1
fi

echo "✓ Node.js версия: $(node --version)"
echo "✓ npm версия: $(npm --version)"

# Очистка кэша (опционально)
if [ "$1" == "--clean" ]; then
    echo "🧹 Очистка кэша..."
    rm -rf .next
    rm -rf node_modules/.cache
fi

# Проверка занятости порта
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "⚠️  Порт 3000 занят. Останавливаю процесс..."
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 2
fi

echo "🚀 Запуск dev-сервера..."
echo "   Откройте http://localhost:3000 в браузере"
echo "   Для остановки нажмите Ctrl+C"
echo ""

npm run dev
