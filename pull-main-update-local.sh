#!/usr/bin/env bash
# =============================================================================
#  HackPlatform — подтянуть main и обновить локальное окружение приложения
# =============================================================================
#  Рабочий код и Next.js живут в Desktop/hackplatform/, а не в корне репо.
#  Скрипт: в корне делает git fetch/checkout/pull, в Desktop/hackplatform —
#  npm install, prisma generate, очистка .next.
#
#  Использование (из корня репозитория):
#    ./pull-main-update-local.sh
#    ./pull-main-update-local.sh --dev          # после синка запустить dev
#    ./pull-main-update-local.sh --keep-next   # не удалять .next
#
#  Переменные (опционально):
#    REMOTE=origin  BRANCH=main
# =============================================================================

set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

REMOTE="${REMOTE:-origin}"
BRANCH="${BRANCH:-main}"
RUN_DEV=false
KEEP_NEXT=false

for arg in "$@"; do
  case "$arg" in
    --dev) RUN_DEV=true ;;
    --keep-next) KEEP_NEXT=true ;;
    -h|--help)
      sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
  esac
done

GIT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${GIT_ROOT}/Desktop/hackplatform"

if [[ ! -d "$APP_DIR" ]]; then
  echo -e "${RED}Не найдена папка приложения: ${APP_DIR}${NC}"
  echo "Ожидается структура репо с Desktop/hackplatform (см. .cursor/rules/project-workflow.mdc)."
  exit 1
fi

echo ""
echo -e "${CYAN}══════════════════════════════════════════════════════════${NC}"
echo -e "${CYAN}  HackPlatform — sync ${REMOTE}/${BRANCH} → Desktop/hackplatform${NC}"
echo -e "${CYAN}  ${APP_DIR}${NC}"
echo -e "${CYAN}══════════════════════════════════════════════════════════${NC}"
echo ""

if "$RUN_DEV"; then
  echo -e "${YELLOW}[0]${NC} Освобождаем порт 3000..."
  lsof -ti:3000 2>/dev/null | xargs kill -9 2>/dev/null || true
  sleep 1
  echo -e "${GREEN}  ✓ Готово${NC}"
  echo ""
fi

echo -e "${YELLOW}[1]${NC} git fetch ${REMOTE} && checkout ${BRANCH} && pull..."
cd "$GIT_ROOT"
git fetch "$REMOTE"
git checkout "$BRANCH"
git pull "$REMOTE" "$BRANCH"
echo -e "${GREEN}  ✓ Репозиторий обновлён${NC}"
echo ""
git log --oneline -3
echo ""

echo -e "${YELLOW}[2]${NC} npm install в Desktop/hackplatform..."
cd "$APP_DIR"
npm install --legacy-peer-deps
echo -e "${GREEN}  ✓ Зависимости установлены${NC}"
echo ""

if [[ -f prisma/schema.prisma ]]; then
  echo -e "${YELLOW}[3]${NC} npx prisma generate..."
  npx prisma generate
  echo -e "${GREEN}  ✓ Prisma Client сгенерирован${NC}"
  echo ""
else
  echo -e "${YELLOW}[3]${NC} prisma/schema.prisma не найден — пропуск prisma generate"
  echo ""
fi

if "$KEEP_NEXT"; then
  echo -e "${YELLOW}[4]${NC} .next не трогаем (--keep-next)"
  echo ""
else
  echo -e "${YELLOW}[4]${NC} удаляем .next..."
  rm -rf .next
  echo -e "${GREEN}  ✓ Кэш Next очищен${NC}"
  echo ""
fi

echo -e "${GREEN}Синхронизация завершена.${NC}"
echo ""
echo -e "Дальше из этой же папки:"
echo -e "  ${CYAN}cd Desktop/hackplatform && ulimit -n 65536 && npm run dev${NC}"
echo -e "При EMFILE / Watchpack: ${CYAN}npm run dev:poll${NC}"
echo ""

if "$RUN_DEV"; then
  echo -e "${YELLOW}Запуск dev (Ctrl+C — остановить)...${NC}"
  echo ""
  ulimit -n 65536 2>/dev/null || true
  npm run dev
fi
