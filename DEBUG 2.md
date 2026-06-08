# Инструкция по запуску dev-сервера

## Шаг 1: Проверка Node.js

Убедитесь, что Node.js установлен и доступен:
```bash
source ~/.nvm/nvm.sh
node --version
npm --version
```

Если команды не работают, установите Node.js через nvm:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.nvm/nvm.sh
nvm install --lts
nvm use --lts
```

## Шаг 2: Очистка кэша и переустановка зависимостей

```bash
# Остановите все процессы Next.js (если запущены)
pkill -f "next dev"

# Очистите кэш
rm -rf .next
rm -rf node_modules/.cache

# Переустановите зависимости (опционально)
npm install
```

## Шаг 3: Запуск dev-сервера

```bash
# Убедитесь, что вы в правильной директории
cd /Users/kuchuch/Desktop/hackplatform

# Инициализируйте nvm (если нужно)
source ~/.nvm/nvm.sh

# Запустите сервер
npm run dev
```

## Шаг 4: Проверка

После запуска вы должны увидеть:
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

Откройте в браузере: http://localhost:3000

## Если проблема сохраняется

1. Проверьте, не занят ли порт 3000:
   ```bash
   lsof -ti:3000
   ```

2. Попробуйте запустить на другом порту:
   ```bash
   PORT=3001 npm run dev
   ```

3. Проверьте логи ошибок в терминале, где запущен `npm run dev`

4. Убедитесь, что все файлы на месте:
   ```bash
   ls -la src/app/community/\[id\]/page.tsx
   ```
