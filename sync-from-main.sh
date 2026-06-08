#!/bin/bash
# ===========================================
#  HackPlatform — подтянуть main и поднять локалку
# ===========================================
#  Условия: один фронт в корне репо (src/, package.json здесь же).
#  См. .cursor/rules/hackplatform-repo-layout.mdc
#
#  Запуск из любого места:
#    /path/to/hackplatform/sync-from-main.sh
#  или:
#    cd /path/to/hackplatform && ./sync-from-main.sh
# ===========================================

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${CYAN}   HackPlatform — main + dev (корень репо)    ${NC}"
echo -e "${CYAN}   $PROJECT_ROOT"
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo ""

echo -e "${YELLOW}[1/6]${NC} Освобождаем порт 3000..."
lsof -ti:3000 2>/dev/null | xargs kill -9 2>/dev/null || true
sleep 1
echo -e "${GREEN}  ✓ Порт 3000 свободен${NC}"
echo ""

echo -e "${YELLOW}[2/6]${NC} git checkout main && git pull origin main..."
cd "$PROJECT_ROOT"

if ! git diff --quiet 2>/dev/null; then
  echo -e "${YELLOW}  ⚠ Есть незакоммиченные изменения — делаю git stash...${NC}"
  git stash push -m "sync-from-main auto-stash $(date +%Y%m%d_%H%M%S)"
  echo -e "${GREEN}  ✓ Изменения сохранены в stash${NC}"
fi

git checkout main || { echo -e "\033[0;31m  ✗ git checkout main не удался${NC}"; exit 1; }
git pull origin main || { echo -e "\033[0;31m  ✗ git pull origin main не удался${NC}"; exit 1; }
echo -e "${GREEN}  ✓ Код обновлён${NC}"
echo ""
echo -e "${CYAN}  Последние коммиты:${NC}"
git log --oneline -3
echo ""

echo -e "${YELLOW}[3/6]${NC} npm install --legacy-peer-deps..."
npm install --legacy-peer-deps
echo -e "${GREEN}  ✓ Зависимости установлены${NC}"
echo ""

echo -e "${YELLOW}[4/6]${NC} Удаляем .next..."
rm -rf .next
echo -e "${GREEN}  ✓ Кеш очищен${NC}"
echo ""

echo -e "${YELLOW}[5/6]${NC} ulimit -n 65536..."
ulimit -n 65536 2>/dev/null || true
echo -e "${GREEN}  ✓ Готово${NC}"
echo ""

echo -e "${YELLOW}[6/6]${NC} Запуск dev (Turbopack)..."
echo ""
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  → http://localhost:3000${NC}"
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  Ctrl+C чтобы остановить${NC}"
echo -e "${YELLOW}  При EMFILE: npm run dev:poll${NC}"
echo ""

npm run dev:clean
