# Работа с Figma в проекте

Если Figma MCP не подключается или не работает, можно использовать **REST API Figma** через токен.

## 1. Токен доступа

1. Откройте [Figma](https://www.figma.com) → **Settings** (иконка профиля) → **Account**.
2. Раздел **Personal access tokens** → **Generate new token**.
3. Скопируйте токен и сохраните в переменную окружения:

```bash
export FIGMA_ACCESS_TOKEN="figd_xxxxxxxx..."
```

Или добавьте в `.env.local` (не коммитьте в git):

```
FIGMA_ACCESS_TOKEN=figd_xxxxxxxx...
```

## 2. CLI-скрипт (экспорт нод и картинок)

Из корня проекта:

```bash
# Получить JSON выбранной ноды
FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs "https://www.figma.com/design/sPIpPKGv8OJLewauLdpkeE/Algoaccelerator?node-id=96-15318"

# Экспортировать картинки ноды в папку
FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs "https://www.figma.com/design/...?node-id=96-15318" --images --out=./public/partners

# Формат: png (по умолчанию), jpg, svg
FIGMA_ACCESS_TOKEN=xxx node scripts/figma-fetch.mjs "URL" --images --out=./public/figma --format=svg
```

Скрипт выводит в stdout JSON структуры ноды; с `--images` дополнительно сохраняет изображения в указанную папку.

## 3. Использование API в коде

В приложении можно использовать клиент из `@/lib/figma-api`:

```ts
import {
  parseFigmaUrl,
  getFileNodes,
  getImages,
  downloadImage,
} from '@/lib/figma-api'

const url = 'https://www.figma.com/design/sPIpPKGv8OJLewauLdpkeE/...?node-id=96-15318'
const { fileKey, nodeId } = parseFigmaUrl(url)

// Только на сервере (NEXT_PUBLIC_ не использовать для токена)
const token = process.env.FIGMA_ACCESS_TOKEN
if (token && nodeId) {
  const nodes = await getFileNodes({ token, fileKey, nodeIds: [nodeId] })
  const images = await getImages({ token, fileKey, nodeIds: [nodeId], format: 'png' })
  // ...
}
```

Токен не должен попадать в клиентский бандл — вызывайте эти функции в API routes или в `getServerSideProps`/серверных компонентах.

## 4. MCP Figma (когда работает)

При подключённом Figma MCP в Cursor можно использовать ассеты по URL вида:

```
https://www.figma.com/api/mcp/asset/<asset-id>
```

Такие URL работают только при активном MCP-сервере Figma и его авторизации в Figma.

## 5. Проверка подключения

```bash
# Должен вернуть JSON без ошибки
FIGMA_ACCESS_TOKEN=your_token node scripts/figma-fetch.mjs "https://www.figma.com/design/sPIpPKGv8OJLewauLdpkeE/Algoaccelerator?node-id=96-15318"
```

Если видите `403` — проверьте токен и права доступа к файлу (файл должен быть доступен вашему аккаунту).
