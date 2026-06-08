#!/bin/bash

cd "$(dirname "$0")"

# Инициализация nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Остановка всех процессов Next.js
echo "🛑 Останавливаю процессы Next.js..."
pkill -f "next dev" 2>/dev/null
pkill -f "next-server" 2>/dev/null
sleep 2

# Освобождение порта 3000
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "🔓 Освобождаю порт 3000..."
    kill -9 $(lsof -ti:3000) 2>/dev/null
    sleep 1
fi

# Очистка кэша
echo "🧹 Очищаю кэш..."
rm -rf .next
rm -rf node_modules/.cache

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден. Инициализирую nvm..."
    source ~/.nvm/nvm.sh
fi

echo "✓ Node.js: $(node --version)"
echo "✓ npm: $(npm --version)"

# Запуск сервера
echo ""
echo "🚀 Запускаю dev-сервер..."
echo "   Откройте http://localhost:3000 в браузере"
echo "   Для остановки нажмите Ctrl+C"
echo ""

npm run dev
