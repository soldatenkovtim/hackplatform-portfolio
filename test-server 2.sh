#!/bin/bash

cd "$(dirname "$0")"

echo "=== Диагностика ==="
echo ""

# Проверка Node.js
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

if command -v node &> /dev/null; then
    echo "✓ Node.js: $(node --version)"
else
    echo "✗ Node.js не найден!"
    exit 1
fi

if command -v npm &> /dev/null; then
    echo "✓ npm: $(npm --version)"
else
    echo "✗ npm не найден!"
    exit 1
fi

echo ""
echo "=== Проверка файлов ==="
if [ -f "src/app/community/[id]/page.tsx" ]; then
    echo "✓ Файл community/[id]/page.tsx существует"
else
    echo "✗ Файл community/[id]/page.tsx НЕ найден!"
fi

if [ -f "package.json" ]; then
    echo "✓ package.json существует"
else
    echo "✗ package.json НЕ найден!"
    exit 1
fi

echo ""
echo "=== Очистка ==="
rm -rf .next
echo "✓ Кэш очищен"

echo ""
echo "=== Запуск сервера ==="
echo "Сервер запускается... Откройте http://localhost:3000"
echo "Для остановки нажмите Ctrl+C"
echo ""

npm run dev
