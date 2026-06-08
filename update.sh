#!/bin/bash
# ===========================================
#  HackPlatform — Обновление с main и запуск localhost
# ===========================================
#  Рабочий проект: /Users/kuchuch/projects/hackplatform/
#  (корень репо — здесь же src/, package.json; руководитель пушит сюда)
#
#  Использование:
#    cd /Users/kuchuch/projects/hackplatform && ./update.sh
# ===========================================

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Корень репо = рабочий проект (здесь git, src/, package.json)
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${CYAN}   HackPlatform — Обновление и запуск        ${NC}"
echo -e "${CYAN}   $PROJECT_ROOT"
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo ""

# ── 1. Останавливаем старый dev-сервер ─────────────────
echo -e "${YELLOW}[1/6]${NC} Освобождаем порт 3000..."
lsof -ti:3000 2>/dev/null | xargs kill -9 2>/dev/null || true
sleep 1
echo -e "${GREEN}  ✓ Порт 3000 свободен${NC}"
echo ""

# ── 2. main и pull ─────────────────────────────────────
echo -e "${YELLOW}[2/6]${NC} git checkout main && git pull origin main..."
cd "$PROJECT_ROOT"
git checkout main
git pull origin main
echo -e "${GREEN}  ✓ Код обновлён${NC}"
echo ""
echo -e "${CYAN}  Последние коммиты:${NC}"
git log --oneline -3
echo ""

# ── 3. Зависимости ────────────────────────────────────
echo -e "${YELLOW}[3/6]${NC} npm install --legacy-peer-deps..."
npm install --legacy-peer-deps
echo -e "${GREEN}  ✓ Зависимости установлены${NC}"
echo ""

# ── 4. Чистка кеша Next.js ─────────────────────────────
echo -e "${YELLOW}[4/6]${NC} Удаляем .next..."
rm -rf .next
echo -e "${GREEN}  ✓ Кеш очищен${NC}"
echo ""

# ── 5. Лимит файлов (опционально) ──────────────────────
echo -e "${YELLOW}[5/6]${NC} ulimit -n 65536..."
ulimit -n 65536 2>/dev/null || true
echo -e "${GREEN}  ✓ Готово${NC}"
echo ""

# ── 6. Запуск dev с Turbopack ──────────────────────────
echo -e "${YELLOW}[6/6]${NC} Запуск dev-сервера (Turbopack)..."
echo ""
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  → http://localhost:3000${NC}"
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${YELLOW}  Ctrl+C чтобы остановить${NC}"
echo ""

npm run dev:clean
