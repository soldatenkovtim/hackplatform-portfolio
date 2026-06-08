#!/bin/bash

cd "$(dirname "$0")"

# Инициализация nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "🚀 Запуск dev-сервера..."
echo ""
echo "⚠️  ВАЖНО:"
echo "   - Первая компиляция может занять 1-2 минуты"
echo "   - Дождитесь сообщения '✓ Ready'"
echo "   - НЕ закрывайте терминал"
echo ""
echo "📝 Откройте http://localhost:3000 после запуска"
echo ""

npm run dev
